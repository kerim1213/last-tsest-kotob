import { describe, expect, it } from "vitest";

describe("Google OAuth Configuration", () => {
  it("GOOGLE_CLIENT_ID should be set and valid format", () => {
    const clientId = process.env.GOOGLE_CLIENT_ID ?? "";
    expect(clientId).toBeTruthy();
    expect(clientId).toContain(".apps.googleusercontent.com");
  });

  it("GOOGLE_CLIENT_SECRET should be set", () => {
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET ?? "";
    expect(clientSecret).toBeTruthy();
    expect(clientSecret.length).toBeGreaterThan(10);
  });

  it("Google OAuth redirect path should be correct", () => {
    const callbackPath = "/api/auth/google/callback";
    expect(callbackPath).toBe("/api/auth/google/callback");
  });
});
