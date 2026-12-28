import crypto from "crypto";

export type OtpEntry = {
  otp: string;
  expiresAt: number;
  attempts: number;
  lastSentAt: number;
  sendCount: number;
  windowStart: number;
};

const globalForOtp = globalThis as unknown as {
  klyraOtpStore?: Map<string, OtpEntry>;
};

export const otpStore =
  globalForOtp.klyraOtpStore || new Map<string, OtpEntry>();

if (process.env.NODE_ENV !== "production") {
  globalForOtp.klyraOtpStore = otpStore;
}

export const OTP_TTL_MS = 5 * 60 * 1000; // 5 minutes expiry
export const OTP_MAX_ATTEMPTS = 5; // max wrong tries per OTP
export const OTP_RESEND_COOLDOWN_MS = 60 * 1000; // 60 seconds cooldown
export const OTP_RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 min window
export const OTP_MAX_SENDS_PER_WINDOW = 5; // max 5 OTPs per 15 min

export function generateOtp(): string {
  return crypto.randomInt(100000, 1000000).toString();
}