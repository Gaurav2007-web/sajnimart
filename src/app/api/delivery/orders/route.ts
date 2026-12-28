import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session || (session.role !== "DELIVERY" && session.role !== "ADMIN")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const orders = await prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { name: true, phone: true } },
        address: true,
        items: {
          include: {
            product: { select: { title: true } },
          },
        },
      },
    });
    return NextResponse.json(orders);
  } catch (error) {
    console.error("GET /api/delivery/orders error:", error);
    return NextResponse.json({ error: "Failed to load orders" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const session = await getSession();
  if (!session || (session.role !== "DELIVERY" && session.role !== "ADMIN")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { orderId, status } = await req.json();
    const allowed = ["OUT_FOR_DELIVERY", "DELIVERED"];
    if (!orderId || !allowed.includes(status)) {
      return NextResponse.json(
        { error: "Invalid orderId or status" },
        { status: 400 }
      );
    }

    const updated = await prisma.order.update({
      where: { id: orderId },
      data: { status },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("PATCH /api/delivery/orders error:", error);
    return NextResponse.json({ error: "Failed to update order status" }, { status: 500 });
  }
}