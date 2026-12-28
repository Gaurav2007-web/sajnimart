import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get("q")?.trim();

    if (!query) {
      return NextResponse.json(
        { error: "Please enter your mobile number or order number." },
        { status: 400 }
      );
    }

    const orders = await prisma.order.findMany({
      where: {
        OR: [
          { orderNumber: { equals: query, mode: "insensitive" } },
          { user: { phone: query } },
        ],
      },
      include: {
        address: true,
        items: {
          include: {
            product: {
              select: { title: true, slug: true, images: true },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(orders);
  } catch (error) {
    console.error("Track order API error:", error);
    return NextResponse.json({ error: "Failed to fetch orders." }, { status: 500 });
  }
}