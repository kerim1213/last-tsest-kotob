/**
 * سكربت تسجيل دخول محلي للتطوير فقط
 * يُنشئ مستخدم admin في قاعدة البيانات ويولّد JWT token
 *
 * الاستخدام: node dev-login.mjs
 */
import { SignJWT } from "jose";
import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

const DATABASE_URL = process.env.DATABASE_URL || "mysql://root@localhost:3306/kotop_store";
const JWT_SECRET = process.env.JWT_SECRET || "my-super-secret-jwt-key-change-me-please-32chars";

async function main() {
  // Parse DATABASE_URL
  const url = new URL(DATABASE_URL);
  const connection = await mysql.createConnection({
    host: url.hostname,
    port: parseInt(url.port) || 3306,
    user: url.username,
    password: url.password || undefined,
    database: url.pathname.slice(1),
  });

  const openId = "google:kerim1albayrak";
  const email = "kerim1albayrak@gmail.com";
  const name = "Kerim";

  // Check if user exists
  const [rows] = await connection.execute(
    "SELECT id, role FROM users WHERE openId = ?",
    [openId]
  );

  if (rows.length === 0) {
    // Create admin user
    await connection.execute(
      `INSERT INTO users (openId, email, name, loginMethod, role, lastSignedIn)
       VALUES (?, ?, ?, 'google', 'admin', NOW())`,
      [openId, email, name]
    );
    console.log("✅ Admin user created in database");
  } else {
    // Make sure they're admin
    await connection.execute(
      "UPDATE users SET role = 'admin' WHERE openId = ?",
      [openId]
    );
    console.log("✅ Admin user already exists, role confirmed as admin");
  }

  await connection.end();

  // Generate JWT token
  const secret = new TextEncoder().encode(JWT_SECRET);
  const token = await new SignJWT({
    openId: openId,
    appId: "kotob-store",
    name: name,
  })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setIssuedAt()
    .setExpirationTime("365d")
    .sign(secret);

  console.log("\n🔑 JWT Token generated successfully!\n");
  console.log("📋 Copy this and run it in your browser console (F12 → Console) at http://localhost:3000:\n");
  console.log(`document.cookie = "app_session_id=${token}; path=/; max-age=31536000";`);
  console.log("\n✅ Then refresh the page and go to http://localhost:3000/admin\n");
}

main().catch(console.error);
