import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword, verifyResetToken } from "@/lib/user-auth";

export async function POST(req: Request) {
  try {
    const { token, newPassword } = await req.json();
    if (!token || !newPassword || String(newPassword).length < 6) {
      return NextResponse.json(
        { error: "Valid token aur kam se kam 6 character ka password zaroori hai." },
        { status: 400 }
      );
    }

    const email = verifyResetToken(String(token));
    if (!email) {
      return NextResponse.json({ error: "Reset link expire ya invalid ho gaya hai." }, { status: 400 });
    }

    await prisma.user.update({
      where: { email },
      data: { password: hashPassword(String(newPassword)) },
    });

    return NextResponse.json({ success: true, message: "Password successfully reset ho gaya!" });
  } catch (error) {
    console.error("Reset password error:", error);
    return NextResponse.json({ error: "Password reset failed." }, { status: 500 });
  }
}