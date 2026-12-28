import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const { productId, name, rating, title, comment } = await req.json();

    if (!productId || !name || !rating || !title || !comment) {
      return NextResponse.json(
        { error: "Please fill all review fields." },
        { status: 400 }
      );
    }

    const email = `${name.toLowerCase().replace(/[^a-z0-9]/g, "") || "guest"}-${Date.now().toString().slice(-4)}@sajnimart.local`;
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: "guest-review-no-login",
        role: "CUSTOMER",
      },
    });

    const review = await prisma.review.create({
      data: {
        productId,
        userId: user.id,
        rating: Math.min(5, Math.max(1, Number(rating))),
        title,
        comment,
        isVerified: true,
      },
      include: { user: { select: { name: true } } },
    });

    const stats = await prisma.review.aggregate({
      where: { productId },
      _avg: { rating: true },
      _count: { rating: true },
    });

    await prisma.product.update({
      where: { id: productId },
      data: {
        avgRating: stats._avg.rating || 0,
        reviewCount: stats._count.rating || 0,
      },
    });

    return NextResponse.json(review, { status: 201 });
  } catch (error) {
    console.error("POST /api/products/reviews error:", error);
    return NextResponse.json({ error: "Failed to submit review." }, { status: 500 });
  }
}