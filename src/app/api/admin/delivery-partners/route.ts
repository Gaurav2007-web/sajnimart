import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/admin-auth";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [partners, activeOrders] = await Promise.all([
    prisma.user.findMany({
      where: { role: "DELIVERY" },
      orderBy: { createdAt: "desc" },
      select: { id: true, name: true, email: true, phone: true, createdAt: true },
    }),
    prisma.order.findMany({
      where: { status: { not: "CANCELLED" } },
      orderBy: { createdAt: "desc" },
      include: {
        address: true,
        items: {
          include: {
            product: { select: { title: true, images: true } },
          },
        },
      },
    }),
  ]);

  return NextResponse.json({ partners, activeOrders });
}