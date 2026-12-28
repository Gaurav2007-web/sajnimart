import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import {
  generateOtp,
  otpStore,
  OTP_TTL_MS,
  OTP_RESEND_COOLDOWN_MS,
  OTP_RATE_LIMIT_WINDOW_MS,
  OTP_MAX_SENDS_PER_WINDOW,
} from "@/lib/otp-store";

export async function POST(req: Request) {
  try {
    const { identifier } = await req.json();
    const clean = String(identifier || "").trim().toLowerCase();

    const isPhone = /^[6-9]\d{9}$/.test(clean);
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean);

    if (!isPhone && !isEmail) {
      return NextResponse.json(
        { error: "Please enter a valid email address or 10-digit mobile number." },
        { status: 400 }
      );
    }

    const now = Date.now();
    const existing = otpStore.get(clean);

    if (existing) {
      const waitMs = OTP_RESEND_COOLDOWN_MS - (now - existing.lastSentAt);
      if (waitMs > 0) {
        const waitSec = Math.ceil(waitMs / 1000);
        return NextResponse.json(
          { error: `Please wait ${waitSec}s before requesting another OTP.` },
          { status: 429 }
        );
      }

      const inWindow = now - existing.windowStart < OTP_RATE_LIMIT_WINDOW_MS;
      if (inWindow && existing.sendCount >= OTP_MAX_SENDS_PER_WINDOW) {
        return NextResponse.json(
          { error: "Too many OTP requests. Please try again after 15 minutes." },
          { status: 429 }
        );
      }
    }

    const otp = generateOtp();
    const inWindow = existing && now - existing.windowStart < OTP_RATE_LIMIT_WINDOW_MS;

    otpStore.set(clean, {
      otp,
      expiresAt: now + OTP_TTL_MS,
      attempts: 0,
      lastSentAt: now,
      sendCount: inWindow ? existing.sendCount + 1 : 1,
      windowStart: inWindow ? existing.windowStart : now,
    });

    if (isEmail && process.env.EMAIL_USER && process.env.EMAIL_PASS) {
      const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS,
        },
      });

      await transporter.sendMail({
        from: `"Klyra" <${process.env.EMAIL_USER}>`,
        to: clean,
        subject: "Your Klyra Login OTP",
        html: `
          <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 8px; max-width: 420px;">
            <h2 style="color: #db2777; margin: 0 0 10px;">Klyra</h2>
            <p style="font-size: 14px; color: #333;">Your 6-digit login OTP is:</p>
            <div style="font-size: 28px; font-weight: bold; letter-spacing: 6px; color: #111; background: #fdf2f8; padding: 12px; text-align: center; border-radius: 6px; margin: 15px 0;">
              ${otp}
            </div>
            <p style="font-size: 12px; color: #666;">This OTP is valid for 5 minutes. Do not share it with anyone.</p>
          </div>
        `,
      });

      return NextResponse.json({
        success: true,
        message: "OTP sent to your email inbox!",
      });
    }

    return NextResponse.json(
      { error: "Please enter your email address to receive a real OTP." },
      { status: 400 }
    );
  } catch (error) {
    console.error("Send OTP error:", error);
    return NextResponse.json({ error: "Failed to send OTP." }, { status: 500 });
  }
}