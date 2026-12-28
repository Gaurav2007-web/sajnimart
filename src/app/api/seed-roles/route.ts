import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth";

export async function GET() {
  try {
    const admin = await prisma.user.upsert({
      where: { email: "admin@sajnimart.com" },
      update: { role: "ADMIN", password: hashPassword("Sajni@2026") },
      create: {
        name: "SajniMart Admin",
        email: "admin@sajnimart.com",
        phone: "9999999999",
        password: hashPassword("Sajni@2026"),
        role: "ADMIN",
      },
    });

    const delivery = await prisma.user.upsert({
      where: { email: "delivery@sajnimart.com" },
      update: { role: "DELIVERY", password: hashPassword("Delivery@2026") },
      create: {
        name: "Delivery Agent",
        email: "delivery@sajnimart.com",
        phone: "8888888888",
        password: hashPassword("Delivery@2026"),
        role: "DELIVERY",
      },
    });

    return NextResponse.json({
      success: true,
      message: "Default accounts ready!",
      accounts: [
        { role: admin.role, email: admin.email, password: "Sajni@2026" },
        { role: delivery.role, email: delivery.email, password: "Delivery@2026" },
      ],
    });
  } catch (error) {
    console.error("Seed roles error:", error);
    return NextResponse.json({ error: "Failed to seed roles" }, { status: 500 });
  }
}