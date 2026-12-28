import { NextResponse } from "next/server";
import Razorpay from "razorpay";

export async function POST(req: Request) {
  try {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret || keyId.includes("xxxxx")) {
      return NextResponse.json(
        { error: "Razorpay test keys are not configured in .env yet." },
        { status: 400 }
      );
    }

    const { amount } = await req.json();
    const numericAmount = Math.round(Number(amount) * 100); // paise mein

    if (!numericAmount || numericAmount < 100) {
      return NextResponse.json({ error: "Invalid order amount." }, { status: 400 });
    }

    const razorpay = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });

    const order = await razorpay.orders.create({
      amount: numericAmount,
      currency: "INR",
      receipt: `sm_${Date.now()}`,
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