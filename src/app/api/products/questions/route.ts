import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const { productId, name, question } = await req.json();

    if (!productId || !name || !question) {
      return NextResponse.json(
        { error: "Please enter your name and question." },
        { status: 400 }
      );
    }

    const email = `${name.toLowerCase().replace(/[^a-z0-9]/g, "") || "guest"}-${Date.now().toString().slice(-4)}@sajnimart.local`;
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: "guest-question-no-login",
        role: "CUSTOMER",
      },
    });

    const saved = await prisma.question.create({
      data: {
        productId,
        userId: user.id,
        question,
      },
      include: { user: { select: { name: true } } },
    });

    return NextResponse.json(saved, { status: 201 });
  } catch (error) {
    console.error("POST /api/products/questions error:", error);
    return NextResponse.json({ error: "Failed to submit question." }, { status: 500 });
  }
}