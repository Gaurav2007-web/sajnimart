import crypto from "crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "sajnimart_admin_session";

function getSecret() {
  return process.env.ADMIN_SECRET || "sajnimart-fallback-secret-change-in-env";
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
    const expectedSig = crypto
      .createHmac("sha256", getSecret())
      .update(`${email}:${ts}`)
      .digest("hex");
    return (
      email === (process.env.ADMIN_EMAIL || "admin@sajnimart.com") &&
      crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig))
    );
  } catch {
    return false;
  }
}

export async function isAdminAuthenticated() {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifyAdminToken(token);
}