type OtpEntry = {
  otp: string;
  expiresAt: number;
};

const globalForOtp = globalThis as unknown as {
  sajnimartOtpStore?: Map<string, OtpEntry>;
};

export const otpStore =
  globalForOtp.sajnimartOtpStore || new Map<string, OtpEntry>();

if (process.env.NODE_ENV !== "production") {
  globalForOtp.sajnimartOtpStore = otpStore;
}

export function generateOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}