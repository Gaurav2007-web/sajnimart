import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/user-auth";

export async function POST(req: Request) {
  const { getSession } = await import("@/lib/auth");
  const session = await getSession().catch(() => null);
  if (!session?.userId) {
    return NextResponse.json(
      { error: "Please login to place an order." },
      { status: 401 }
    );
  }
  try {
    const body = await req.json();
    const { customer, items, paymentMethod, couponCode } = body;

    if (!customer?.fullName || !customer?.phone || !customer?.pincode || !items?.length) {
      return NextResponse.json(
        { error: "Please fill all required address details and keep at least 1 item in cart." },
        { status: 400 }
      );
    }

    // Fetch real prices from DB (never trust client-side price)
    const productIds: string[] = Array.from(new Set(items.map((i: { productId: string }) => String(i.productId))));
    const dbProducts = await prisma.product.findMany({
      where: { id: { in: productIds } },
      select: { id: true, sellingPrice: true, title: true },
    });

    const productMap = new Map(dbProducts.map((p) => [p.id, p]));
    let subtotal = 0;

    const validatedItems = items.map(
      (item: {
        productId: string;
        size?: string | null;
        color?: string | null;
        quantity: number;
      }) => {
        const dbProd = productMap.get(String(item.productId));
        if (!dbProd) {
          throw new Error("One or more products in cart are unavailable.");
        }
        const qty = Math.max(1, Math.min(50, Math.floor(Number(item.quantity) || 1)));
        subtotal += dbProd.sellingPrice * qty;
        return {
          productId: dbProd.id,
          variant: [item.color, item.size].filter(Boolean).join(" / ") || null,
          quantity: qty,
          price: dbProd.sellingPrice,
        };
      }
    );

    let discount = 0;
    const code = typeof couponCode === "string" ? couponCode.trim().toUpperCase() : "";
    if (code) {
      const dbCoupon = await prisma.coupon.findUnique({ where: { code } });
      if (
        dbCoupon &&
        dbCoupon.isActive &&
        new Date(dbCoupon.expiresAt) > new Date() &&
        subtotal >= (dbCoupon.minOrder || 0)
      ) {
        if (dbCoupon.discountPct) {
          discount = Math.round((subtotal * dbCoupon.discountPct) / 100);
          if (dbCoupon.maxDiscount) {
            discount = Math.min(discount, dbCoupon.maxDiscount);
          }
        } else if (dbCoupon.flatAmount) {
          discount = Math.min(dbCoupon.flatAmount, subtotal);
        }
      }
    }

    const totalAmount = Math.max(0, subtotal - discount);

    const email = `${customer.phone}@klyra.local`;
    const session = await getSession();
    let user = session
      ? await prisma.user.findUnique({ where: { id: session.userId } })
      : await prisma.user.findFirst({
      where: { OR: [{ phone: customer.phone }, { email }] },
    });
    if (user) {
      user = await prisma.user.update({
        where: { id: user.id },
        data: { name: customer.fullName },
      });
    } else {
      user = await prisma.user.create({
        data: {
          name: customer.fullName,
          email,
          phone: customer.phone,
          password: "guest-order-no-login",
          role: "CUSTOMER",
        },
      });
    }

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

    const orderNumber = `KL-${Date.now().toString().slice(-6)}`;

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
          create: validatedItems,
        },
      },
    });

    // Optional email notification to Klyra admin
    if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
      try {
        const transporter = nodemailer.createTransport({
          service: "gmail",
          auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
          },
        });
        await transporter.sendMail({
          from: `"Klyra Orders" <${process.env.EMAIL_USER}>`,
          to: "johnrepper624@gmail.com",
          subject: `New Klyra Order: ${order.orderNumber} (₹${totalAmount})`,
          html: `
            <div style="font-family: Arial, sans-serif; padding: 16px;">
              <h2 style="color: #db2777;">New Order Received — ${order.orderNumber}</h2>
              <p><strong>Customer:</strong> ${customer.fullName} (${customer.phone})</p>
              <p><strong>Address:</strong> ${customer.line1}, ${customer.city}, ${customer.state} - ${customer.pincode}</p>
              <p><strong>Payment:</strong> ${paymentMethod || "COD"} | <strong>Total:</strong> ₹${totalAmount}</p>
            </div>
          `,
        });
      } catch (mailErr) {
        console.error("Order email notification failed:", mailErr);
      }
    }

    return NextResponse.json({
      success: true,
      orderNumber: order.orderNumber,
      orderId: order.id,
      discount,
      totalAmount,
    });
  } catch (error) {
    console.error("Order API error:", error);
    const msg = error instanceof Error ? error.message : "Failed to place order."; return NextResponse.json({ error: msg }, { status: 500 });
  }
}