import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/user-auth";

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { fullName, phone, line1, landmark, city, state, pincode } = await req.json();
  if (!fullName || !phone || !line1 || !city || !state || !pincode) {
    return NextResponse.json({ error: "Please fill all required address fields." }, { status: 400 });
  }

  const address = await prisma.address.create({
    data: {
      userId: session.userId,
      fullName: String(fullName).trim(),
      phone: String(phone).trim(),
      line1: String(line1).trim(),
      landmark: landmark ? String(landmark).trim() : null,
      city: String(city).trim(),
      state: String(state).trim(),
      pincode: String(pincode).trim(),
    },
  });
  return NextResponse.json({ address }, { status: 201 });
}

export async function DELETE(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Address ID required" }, { status: 400 });

  await prisma.address.deleteMany({
    where: { id, userId: session.userId },
  });
  return NextResponse.json({ success: true });
}