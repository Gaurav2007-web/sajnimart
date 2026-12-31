import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { prisma } from "@/lib/prisma";
import { createResetToken } from "@/lib/user-auth";

export async function POST(req: Request) {
  try {
    const { email } = await req.json();
    const cleanEmail = String(email || "").trim().toLowerCase();
    if (!cleanEmail) {
      return NextResponse.json({ error: "Email daalein." }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { email: cleanEmail } });
    if (!user) {
      return NextResponse.json({ error: "Is email se koi account nahi mila." }, { status: 404 });
    }

    const token = createResetToken(cleanEmail);
    const origin = req.headers.get("origin") || "https://sajnimart.vercel.app";
    const resetPath = `/reset-password?token=${encodeURIComponent(token)}`;
    const fullResetUrl = `${origin}${resetPath}`;

    const smtpUser = process.env.SMTP_USER || process.env.EMAIL_USER || process.env.GMAIL_USER;
    const smtpPass = process.env.SMTP_PASS || process.env.EMAIL_PASS || process.env.GMAIL_APP_PASSWORD;

    if (smtpUser && smtpPass) {
      try {
        const transporter = nodemailer.createTransport({
          service: "gmail",
          auth: { user: smtpUser, pass: smtpPass },
        });

        await transporter.sendMail({
          from: `"Klyra" <${smtpUser}>`,
          to: cleanEmail,
          subject: "Reset your Klyra Password",
          html: `
            <div style="font-family:sans-serif;max-width:480px;margin:auto;padding:24px;border:1px solid #eee;border-radius:12px;">
              <h2 style="color:#db2777;">Klyra Account</h2>
              <p>Namaste ${user.name},</p>
              <p>Aapke account ke liye password reset request aayi hai. Neeche button par click karke naya password set karein (ye link 15 minutes ke liye valid hai):</p>
              <a href="${fullResetUrl}" style="display:inline-block;background:#db2777;color:#fff;padding:12px 24px;border-radius:6px;text-decoration:none;font-weight:bold;margin:16px 0;">Reset Password</a>
              <p style="font-size:12px;color:#666;">Agar ye request aapne nahi ki, toh is email ko ignore karein.</p>
            </div>
          `,
        });

        return NextResponse.json({
          success: true,
          message: "Password reset link aapke email inbox mein bhej diya gaya hai! (Spam folder bhi check karein.)",
        });
      } catch (mailErr) {
        console.error("Nodemailer send error:", mailErr);
      }
    }

    // Fallback when SMTP env vars aren't configured or send fails
    return NextResponse.json({
      success: true,
      message: "Reset link ready hai! Neeche button se password change karein.",
      resetUrl: resetPath,
    });
  } catch (error) {
    console.error("Forgot password error:", error);
    return NextResponse.json({ error: "Reset link nahi ban saka." }, { status: 500 });
  }
}