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
    const resetUrl = `/reset-password?token=${encodeURIComponent(token)}`;

    return NextResponse.json({
      success: true,
      message: "Reset link ready hai! Neeche button se password change karein.",
      resetUrl,
    });
  } catch (error) {
    console.error("Forgot password error:", error);
    return NextResponse.json({ error: "Reset link nahi ban saka." }, { status: 500 });
  }
}