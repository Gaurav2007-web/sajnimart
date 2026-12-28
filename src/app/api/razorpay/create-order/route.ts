import { NextResponse } from "next/server";
import Razorpay from "razorpay";
import { prisma } from "@/lib/prisma";

type CartItemInput = {
  productId: string;
  quantity: number;
};

export async function POST(req: Request) {
  try {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret || keyId.includes("xxxxx")) {
      return NextResponse.json(
        { error: "Razorpay keys are not configured in environment variables yet." },
        { status: 400 }
      );
    }

    const { items, couponCode } = (await req.json()) as {
      items?: CartItemInput[];
      couponCode?: string;
    };

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: "Cart is empty." }, { status: 400 });
    }

    // Fetch real product prices from database (never trust client amount)
    const productIds = [...new Set(items.map((i) => String(i.productId)))];
    const dbProducts = await prisma.product.findMany({
      where: { id: { in: productIds } },
      select: { id: true, sellingPrice: true },
    });

    const priceMap = new Map(dbProducts.map((p) => [p.id, p.sellingPrice]));
    let subtotal = 0;

    for (const item of items) {
      const qty = Math.max(1, Math.min(50, Math.floor(Number(item.quantity) || 1)));
      const unitPrice = priceMap.get(String(item.productId));
      if (unitPrice === undefined) {
        return NextResponse.json(
          { error: "One or more products in cart are no longer available." },
          { status: 400 }
        );
      }
      subtotal += unitPrice * qty;
    }

    // Apply coupon discount on server
    let discount = 0;
    const code = String(couponCode || "").trim().toUpperCase();
    if (code === "SAJNI10" || code === "KLYRA10") {
      discount = Math.round(subtotal * 0.1);
    } else if (code === "WELCOME100") {
      discount = Math.min(100, subtotal);
    }

    const finalInr = Math.max(1, subtotal - discount);
    const amountInPaise = Math.round(finalInr * 100);

    const razorpay = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });

    const order = await razorpay.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt: `kl_${Date.now()}`,
    });

    return NextResponse.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
    });
  } catch (error) {
    console.error("Razorpay create-order error:", error);
    return NextResponse.json({ error: "Failed to initiate payment." }, { status: 500 });
  }
}