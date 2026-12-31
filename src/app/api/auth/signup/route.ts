import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createSessionToken, hashPassword, SESSION_COOKIE } from "@/lib/user-auth";

export async function POST(req: Request) {
  try {
    const { name, email, phone, password, role } = await req.json();
    const cleanEmail = String(email || "").trim().toLowerCase();
    const cleanName = String(name || "").trim();
    const cleanPhone = phone ? String(phone).trim() : null;

    if (!cleanName || !cleanEmail || !password || String(password).length < 6) {
      return NextResponse.json(
        { error: "Name, valid email, aur kam se kam 6 character ka password daalein." },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findUnique({ where: { email: cleanEmail } });
    if (existing) {
      return NextResponse.json({ error: "Ye email pehle se registered hai." }, { status: 409 });
    }

    const safeRole = role === "DELIVERY" ? "DELIVERY" : "CUSTOMER";

    const user = await prisma.user.create({
      data: {
        name: cleanName,
        email: cleanEmail,
        phone: cleanPhone || null,
        password: hashPassword(String(password)),
        role: safeRole,
      },
      select: { id: true, name: true, email: true, role: true },
    });

    const token = createSessionToken({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    const res = NextResponse.json({ user }, { status: 201 });
    res.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch (error) {
    console.error("Signup error:", error);
    return NextResponse.json({ error: "Account create nahi ho saka (phone duplicate ho sakta hai)." }, { status: 500 });
  }
}