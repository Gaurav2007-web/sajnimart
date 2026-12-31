import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/user-auth";

const ALLOWED_STATUSES = ["ORDERED", "PACKED", "SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED"];

export async function GET() {
  const session = await getSession();
  if (!session || (session.role !== "DELIVERY" && session.role !== "ADMIN")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const orders = await prisma.order.findMany({
    where: { status: { not: "CANCELLED" } },
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { name: true, phone: true } },
      address: true,
      items: { include: { product: { select: { title: true } } } },
    },
  });
  return NextResponse.json(orders);
}

export async function PATCH(req: Request) {
  const session = await getSession();
  if (!session || (session.role !== "DELIVERY" && session.role !== "ADMIN")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { orderId, status } = await req.json();
  if (!orderId || !ALLOWED_STATUSES.includes(status)) {
    return NextResponse.json({ error: "Invalid orderId or status" }, { status: 400 });
  }

  const updated = await prisma.order.update({
    where: { id: orderId },
    data: { status },
  });
  return NextResponse.json(updated);
}