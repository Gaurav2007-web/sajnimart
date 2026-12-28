import crypto from "crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "sajnimart_admin_session";
const ADMIN_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

function getSecret() {
  const secret = process.env.ADMIN_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("ADMIN_SECRET environment variable is not set.");
    }
    return "dev-only-admin-secret-change-me";
  }
  return secret;
}

export function createAdminToken(email: string) {
  const payload = `${email}:${Date.now()}`;
  const sig = crypto
    .createHmac("sha256", getSecret())
    .update(payload)
    .digest("hex");
  return Buffer.from(`${payload}:${sig}`).toString("base64url");
}

export function verifyAdminToken(token: string | undefined | null): boolean {
  if (!token) return false;
  try {
    const decoded = Buffer.from(token, "base64url").toString("utf8");
    const parts = decoded.split(":");
    if (parts.length !== 3) return false;
    const [email, ts, sig] = parts;

    const timestamp = Number(ts);
    if (!Number.isFinite(timestamp) || Date.now() - timestamp > ADMIN_TOKEN_TTL_MS) {
      return false;
    }

    const expectedEmail = process.env.ADMIN_EMAIL || "admin@sajnimart.com";
    if (email !== expectedEmail) return false;

    const expectedSig = crypto
      .createHmac("sha256", getSecret())
      .update(`${email}:${ts}`)
      .digest("hex");

    const sigBuf = Buffer.from(sig, "utf8");
    const expectedBuf = Buffer.from(expectedSig, "utf8");
    if (sigBuf.length !== expectedBuf.length) return false;

    return crypto.timingSafeEqual(sigBuf, expectedBuf);
  } catch {
    return false;
  }
}

export async function isAdminAuthenticated() {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifyAdminToken(token);
}