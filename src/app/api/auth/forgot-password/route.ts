import { NextResponse } from "next/server";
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

    const resendKey = process.env.RESEND_API_KEY;
    const fromEmail = process.env.EMAIL_FROM || "Klyra <onboarding@resend.dev>";

    if (resendKey) {
      const emailRes = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [cleanEmail],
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
        }),
      });

      if (emailRes.ok) {
        return NextResponse.json({
          success: true,
          message: "Password reset link aapke email inbox mein bhej diya gaya hai! (Spam folder bhi check karein.)",
        });
      }
    }

    // Fallback when RESEND_API_KEY is not configured yet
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