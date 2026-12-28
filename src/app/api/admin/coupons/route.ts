import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/admin-auth";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const coupons = await prisma.coupon.findMany({
      orderBy: { code: "asc" },
    });
    // Normalize for Admin UI
    const formatted = coupons.map((c) => ({
      id: c.id,
      code: c.code,
      type: c.discountPct ? "PERCENT" : "FLAT",
      value: c.discountPct ?? c.flatAmount ?? 0,
      minOrder: c.minOrder,
      isActive: c.isActive,
    }));
    return NextResponse.json(formatted);
  } catch (error) {
    console.error("GET /api/admin/coupons error:", error);
    return NextResponse.json({ error: "Failed to fetch coupons" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { code, type, value, minOrder } = await req.json();
    if (!code || !type || !value) {
      return NextResponse.json(
        { error: "Code, type, and discount value are required" },
        { status: 400 }
      );
    }

    const numValue = Number(value);
    const coupon = await prisma.coupon.create({
      data: {
        code: code.trim().toUpperCase(),
        discountPct: type === "PERCENT" ? numValue : null,
        flatAmount: type === "FLAT" ? numValue : null,
        minOrder: minOrder ? Number(minOrder) : 0,
        expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 365), // 1 year validity
        isActive: true,
      },
    });

    return NextResponse.json(
      {
        id: coupon.id,
        code: coupon.code,
        type: coupon.discountPct ? "PERCENT" : "FLAT",
        value: coupon.discountPct ?? coupon.flatAmount ?? 0,
        minOrder: coupon.minOrder,
        isActive: coupon.isActive,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/admin/coupons error:", error);
    return NextResponse.json(
      { error: "Failed to create coupon (code might already exist)" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Coupon id is required" }, { status: 400 });
    }
    await prisma.coupon.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/admin/coupons error:", error);
    return NextResponse.json({ error: "Failed to delete coupon" }, { status: 500 });
  }
}