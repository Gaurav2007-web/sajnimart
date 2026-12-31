import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/user-auth";

export async function PATCH(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { name, phone } = await req.json();
  try {
    const user = await prisma.user.update({
      where: { id: session.userId },
      data: {
        name: name ? String(name).trim() : undefined,
        phone: phone ? String(phone).trim() : null,
      },
      select: { id: true, name: true, email: true, phone: true, role: true },
    });
    return NextResponse.json({ user });
  } catch {
    return NextResponse.json({ error: "Phone number already in use or invalid." }, { status: 400 });
  }
}