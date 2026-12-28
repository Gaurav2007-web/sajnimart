import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const COUPONS: Record<string, { type: "PERCENT" | "FLAT"; value: number }> = {
  SAJNI10: { type: "PERCENT", value: 10 },
  WELCOME100: { type: "FLAT", value: 100 },
};

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { customer, items, paymentMethod, couponCode } = body;

    if (!customer?.fullName || !customer?.phone || !customer?.pincode || !items?.length) {
      return NextResponse.json(
        { error: "Please fill all required address details and keep at least 1 item in cart." },
        { status: 400 }
      );
    }

    const subtotal = items.reduce(
      (sum: number, item: { price: number; quantity: number }) =>
        sum + item.price * item.quantity,
      0
    );

    let discount = 0;
    const code = typeof couponCode === "string" ? couponCode.trim().toUpperCase() : "";
    if (code && COUPONS[code]) {
      const rule = COUPONS[code];
      discount =
        rule.type === "PERCENT"
          ? Math.round((subtotal * rule.value) / 100)
          : Math.min(rule.value, subtotal);
    }

    const totalAmount = Math.max(0, subtotal - discount);

    const email = `${customer.phone}@sajnimart.local`;
    const user = await prisma.user.upsert({
      where: { email },
      update: { name: customer.fullName },
      create: {
        name: customer.fullName,
        email,
        phone: customer.phone,
        password: "guest-order-no-login",
        role: "CUSTOMER",
      },
    });

    const address = await prisma.address.create({
      data: {
        userId: user.id,
        fullName: customer.fullName,
        phone: customer.phone,
        pincode: customer.pincode,
        state: customer.state,
        city: customer.city,
        line1: customer.line1,
        landmark: customer.landmark || null,
      },
    });

    const orderNumber = `SM-${Date.now().toString().slice(-6)}`;

    const order = await prisma.order.create({
      data: {
        orderNumber,
        userId: user.id,
        addressId: address.id,
        subtotal,
        discount,
        deliveryFee: 0,
        totalAmount,
        paymentMethod: paymentMethod || "COD",
        paymentStatus: paymentMethod === "ONLINE" ? "PAID" : "PENDING",
        status: "ORDERED",
        items: {
          create: items.map(
            (item: {
              productId: string;
              size?: string | null;
              color?: string | null;
              quantity: number;
              price: number;
            }) => ({
              productId: item.productId,
              variant: [item.color, item.size].filter(Boolean).join(" / ") || null,
              quantity: item.quantity,
              price: item.price,
            })
          ),
        },
      },
    });

    return NextResponse.json({
      success: true,
      orderNumber: order.orderNumber,
      orderId: order.id,
      discount,
      totalAmount,
    });
  } catch (error) {
    console.error("Order API error:", error);
    return NextResponse.json({ error: "Failed to place order." }, { status: 500 });
  }
}