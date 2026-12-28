import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { otpStore, OTP_MAX_ATTEMPTS } from "@/lib/otp-store";
import { SESSION_COOKIE, createSessionToken, hashPassword } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const { identifier, otp, name } = await req.json();
    const clean = String(identifier || "").trim().toLowerCase();
    const enteredOtp = String(otp || "").trim();

    if (!clean || !enteredOtp) {
      return NextResponse.json(
        { error: "Mobile/Email and 6-digit OTP are required." },
        { status: 400 }
      );
    }

    const record = otpStore.get(clean);
    if (!record || record.expiresAt < Date.now()) {
      otpStore.delete(clean);
      return NextResponse.json(
        { error: "OTP expired or not requested. Please resend OTP." },
        { status: 400 }
      );
    }

    if (record.attempts >= OTP_MAX_ATTEMPTS) {
      otpStore.delete(clean);
      return NextResponse.json(
        { error: "Too many invalid attempts. Please request a new OTP." },
        { status: 429 }
      );
    }

    if (record.otp !== enteredOtp) {
      record.attempts += 1;
      const remaining = OTP_MAX_ATTEMPTS - record.attempts;
      if (remaining <= 0) {
        otpStore.delete(clean);
        return NextResponse.json(
          { error: "Too many invalid attempts. Please request a new OTP." },
          { status: 429 }
        );
      }
      otpStore.set(clean, record);
      return NextResponse.json(
        { error: `Invalid OTP. ${remaining} attempt(s) left.` },
        { status: 401 }
      );
    }

    otpStore.delete(clean);

    const isPhone = /^[6-9]\d{9}$/.test(clean);
    let user = isPhone
      ? await prisma.user.findUnique({ where: { phone: clean } })
      : await prisma.user.findUnique({ where: { email: clean } });

    if (!user) {
      user = await prisma.user.create({
        data: {
          name: (name && String(name).trim()) || (isPhone ? `User ${clean.slice(-4)}` : clean.split("@")[0]),
          email: isPhone ? `${clean}@sajnimart.local` : clean,
          phone: isPhone ? clean : null,
          password: hashPassword(`otp-${Date.now()}`),
          role: "CUSTOMER",
        },
      });
    } else if (name && String(name).trim() && user.name.startsWith("User ")) {
      user = await prisma.user.update({
        where: { id: user.id },
        data: { name: String(name).trim() },
      });
    }

    const role = (user.role === "ADMIN" || user.role === "DELIVERY" ? user.role : "CUSTOMER") as
      | "CUSTOMER"
      | "ADMIN"
      | "DELIVERY";

    const token = createSessionToken({
      userId: user.id,
      email: user.email,
      name: user.name,
      role,
    });

    const res = NextResponse.json({
      success: true,
      user: { id: user.id, name: user.name, email: user.email, phone: user.phone, role },
    });

    res.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return res;
  } catch (error) {
    console.error("Verify OTP error:", error);
    return NextResponse.json({ error: "OTP verification failed." }, { status: 500 });
  }
}