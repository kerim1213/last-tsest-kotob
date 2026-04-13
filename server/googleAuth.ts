import { OAuth2Client } from "google-auth-library";
import { Express, Request, Response } from "express";
import { SignJWT } from "jose";
import { ENV } from "./_core/env";
import { getDb } from "./db";
import { users } from "../drizzle/schema";
import { eq } from "drizzle-orm";
import { COOKIE_NAME } from "../shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { activatePendingStaffIfExists } from "./db-staff";

const SCOPES = ["openid", "email", "profile"];

function getClient(redirectUri: string) {
  return new OAuth2Client(
    ENV.googleClientId,
    ENV.googleClientSecret,
    redirectUri,
  );
}

/**
 * Build the redirect URI.
 * Priority:
 * 1. GOOGLE_CALLBACK_URL env var (hardcoded production URL — most reliable)
 * 2. X-Forwarded-Proto + X-Forwarded-Host headers (reverse proxy)
 * 3. req.protocol + Host header (direct fallback)
 */
function getRedirectUri(req: Request): string {
  // Priority 1: hardcoded env var — eliminates all dynamic detection issues
  if (ENV.googleCallbackUrl) {
    console.log("[Google OAuth] Using GOOGLE_CALLBACK_URL:", ENV.googleCallbackUrl);
    return ENV.googleCallbackUrl;
  }

  // Priority 2: X-Forwarded headers (reverse proxy like Nginx/Cloudflare)
  const forwardedProto = req.headers["x-forwarded-proto"];
  const forwardedHost = req.headers["x-forwarded-host"];

  if (forwardedProto && forwardedHost) {
    const proto = Array.isArray(forwardedProto) ? forwardedProto[0] : forwardedProto;
    const host = Array.isArray(forwardedHost) ? forwardedHost[0] : forwardedHost;
    const uri = `${proto}://${host}/api/auth/google/callback`;
    console.log("[Google OAuth] Using X-Forwarded redirect URI:", uri);
    return uri;
  }

  // Priority 3: fallback to req.protocol + Host header
  const proto = req.protocol || "https";
  const host = req.headers["host"] || "";
  const uri = `${proto}://${host}/api/auth/google/callback`;
  console.log("[Google OAuth] Using dynamic redirect URI:", uri);
  return uri;
}

export function registerGoogleAuthRoutes(app: Express) {
  // Step 1: Redirect to Google
  app.get("/api/auth/google", (req: Request, res: Response) => {
    try {
      const redirectUri = getRedirectUri(req);
      const client = getClient(redirectUri);
      const returnTo = (req.query.returnTo as string) || "/";

      console.log("[Google OAuth] Using redirect URI:", redirectUri);

      const url = client.generateAuthUrl({
        access_type: "offline",
        scope: SCOPES,
        prompt: "select_account",
        state: Buffer.from(JSON.stringify({ returnTo, redirectUri })).toString("base64"),
      });

      res.redirect(url);
    } catch (err) {
      console.error("[Google OAuth] Error generating auth URL:", err);
      res.redirect("/?error=oauth_init_failed");
    }
  });

  // Step 2: Handle callback from Google
  app.get("/api/auth/google/callback", async (req: Request, res: Response) => {
    try {
      const { code, state, error } = req.query as Record<string, string>;

      if (error) {
        console.error("[Google OAuth] Error from Google:", error);
        return res.redirect(`/?error=${encodeURIComponent(error)}`);
      }

      if (!code) {
        return res.redirect("/?error=no_code");
      }

      // Parse state
      let returnTo = "/";
      let redirectUri = getRedirectUri(req);
      try {
        const parsed = JSON.parse(Buffer.from(state, "base64").toString());
        returnTo = parsed.returnTo || "/";
        redirectUri = parsed.redirectUri || redirectUri;
      } catch {}

      console.log("[Google OAuth] Callback using redirect URI:", redirectUri);

      const client = getClient(redirectUri);

      // Exchange code for tokens
      const { tokens } = await client.getToken(code);
      client.setCredentials(tokens);

      // Get user info from Google
      const ticket = await client.verifyIdToken({
        idToken: tokens.id_token!,
        audience: ENV.googleClientId,
      });
      const payload = ticket.getPayload();
      if (!payload || !payload.sub) {
        return res.redirect("/?error=invalid_token");
      }

      const googleId = `google:${payload.sub}`;
      const email = payload.email || "";
      const name = payload.name || email;

      // Upsert user in DB
      const db = await getDb();
      if (!db) return res.redirect("/?error=db_unavailable");

      const existing = await db.select().from(users).where(eq(users.openId, googleId)).limit(1);

      let userRole: "admin" | "user" = "user";

      if (existing.length > 0) {
        userRole = existing[0].role;
        // Update last sign in
        await db.update(users)
          .set({ lastSignedIn: new Date(), name, email })
          .where(eq(users.openId, googleId));
      } else {
        // Check if owner email matches → make admin
        if (email && ENV.ownerOpenId && email === ENV.ownerOpenId) {
          userRole = "admin";
        } else {
          // If no admins exist yet, first Google login becomes admin
          const allAdmins = await db.select().from(users).where(eq(users.role, "admin")).limit(1);
          if (allAdmins.length === 0) {
            userRole = "admin";
          }
        }
        await db.insert(users).values({
          openId: googleId,
          name,
          email,
          loginMethod: "google",
          role: userRole,
          lastSignedIn: new Date(),
        });
      }

      // Activate pending staff if this email was pre-registered
      const tempUser = await db.select().from(users).where(eq(users.openId, googleId)).limit(1);
      if (tempUser.length > 0) {
        await activatePendingStaffIfExists(tempUser[0].id, email);
      }

      // Re-fetch to get the final user record
      const finalUser = await db.select().from(users).where(eq(users.openId, googleId)).limit(1);
      if (!finalUser.length) return res.redirect("/?error=user_not_found");

      const user = finalUser[0];

      // Create JWT session - MUST match sdk.verifySession expected format: { openId, appId, name }
      const secret = new TextEncoder().encode(ENV.cookieSecret || "kotob-secret-key-2024");
      const token = await new SignJWT({
        openId: user.openId,
        appId: ENV.appId || "kotob-store",  // fallback for Railway (no VITE_APP_ID)
        name: user.name || "user",
      })
        .setProtectedHeader({ alg: "HS256", typ: "JWT" })
        .setIssuedAt()
        .setExpirationTime("365d")
        .sign(secret);

      // Set session cookie
      const cookieOptions = getSessionCookieOptions(req);
      res.cookie(COOKIE_NAME, token, cookieOptions);

      return res.redirect(returnTo);
    } catch (err) {
      console.error("[Google OAuth] Callback error:", err);
      return res.redirect("/?error=callback_failed");
    }
  });
}
