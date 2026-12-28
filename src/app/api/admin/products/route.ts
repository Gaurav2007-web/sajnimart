import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/admin-auth";

const toSlug = (text: string) =>
  text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const [products, categories, brands] = await Promise.all([
      prisma.product.findMany({
        include: { brand: true, category: true },
        orderBy: { createdAt: "desc" },
      }),
      prisma.category.findMany({ orderBy: { name: "asc" } }),
      prisma.brand.findMany({ orderBy: { name: "asc" } }),
    ]);
    return NextResponse.json({ products, categories, brands });
  } catch (error) {
    console.error("GET /api/admin/products error:", error);
    return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const { title, description, mrp, sellingPrice, imageUrl, categoryId, brandId } = body;

    if (!title || !mrp || !sellingPrice || !categoryId || !brandId) {
      return NextResponse.json({ error: "Please fill all required fields" }, { status: 400 });
    }

    const baseSlug = toSlug(title);
    const slug = `${baseSlug}-${Date.now().toString().slice(-4)}`;

    const product = await prisma.product.create({
      data: {
        title,
        slug,
        description: description || title,
        highlights: ["100% Original Product", "Fast Delivery Across India"],
        specifications: { Brand: "Verified Seller" },
        mrp: Number(mrp),
        sellingPrice: Number(sellingPrice),
        images: [
          imageUrl || "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800&q=80",
        ],
        categoryId,
        brandId,
      },
      include: { brand: true, category: true },
    });

    return NextResponse.json(product, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/products error:", error);
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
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
      return NextResponse.json({ error: "Product id is required" }, { status: 400 });
    }
    await prisma.product.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/admin/products error:", error);
    return NextResponse.json({ error: "Failed to delete product (it may be linked to an order)" }, { status: 500 });
  }
}