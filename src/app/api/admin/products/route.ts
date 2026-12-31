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
        include: { brand: true, category: true, variants: true },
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

type VariantInput = {
  size?: string;
  color?: string;
  colorHex?: string;
  price?: string | number;
  stock?: string | number;
  imageUrl?: string;
};

export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const {
      title,
      description,
      mrp,
      sellingPrice,
      imageUrl,
      imageUrls,
      categoryId,
      brandId,
      variants,
    } = body;

    if (!title || !mrp || !sellingPrice || !categoryId || !brandId) {
      return NextResponse.json({ error: "Please fill all required fields" }, { status: 400 });
    }

    const rawImages: string[] = Array.isArray(imageUrls)
      ? imageUrls
      : typeof imageUrls === "string"
        ? imageUrls.split(/[\n,]+/)
        : [];
    if (imageUrl && typeof imageUrl === "string") rawImages.unshift(imageUrl);

    const cleanImages = Array.from(
      new Set(rawImages.map((u) => u.trim()).filter(Boolean))
    );
    const finalImages =
      cleanImages.length > 0
        ? cleanImages
        : ["https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800&q=80"];

    const baseSlug = toSlug(title);
    const stamp = Date.now().toString().slice(-5);
    const slug = `${baseSlug}-${stamp}`;

    const variantList: VariantInput[] = Array.isArray(variants) ? variants : [];
    const validVariants = variantList
      .filter((v) => v.size?.trim() || v.color?.trim())
      .map((v, idx) => ({
        sku: `KL-${stamp}-${idx + 1}-${Math.floor(Math.random() * 900 + 100)}`,
        size: v.size?.trim() || null,
        color: v.color?.trim() || null,
        colorHex: v.colorHex?.trim() || "#000000",
        price: v.price ? Number(v.price) : null,
        stock: v.stock !== undefined && v.stock !== "" ? Number(v.stock) : 10,
        imageUrl: v.imageUrl?.trim() || null,
      }));

    const product = await prisma.product.create({
      data: {
        title,
        slug,
        description: description || title,
        highlights: ["100% Original Product", "Fast Delivery Across India", "5-Day Easy Replacement"],
        specifications: { Brand: "Klyra Verified" },
        mrp: Number(mrp),
        sellingPrice: Number(sellingPrice),
        images: finalImages,
        categoryId,
        brandId,
        ...(validVariants.length > 0
          ? { variants: { create: validVariants } }
          : {}),
      },
      include: { brand: true, category: true, variants: true },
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
    return NextResponse.json(
      { error: "Failed to delete product (it may be linked to an order)" },
      { status: 500 }
    );
  }
}
export async function PUT(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const { id, title, description, mrp, sellingPrice, categoryId, brandId } = body;
    if (!id || !title || !mrp || !sellingPrice) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }
    const updated = await prisma.product.update({
      where: { id },
      data: {
        title: String(title).trim(),
        description: description ? String(description).trim() : String(title).trim(),
        mrp: Number(mrp),
        sellingPrice: Number(sellingPrice),
        ...(categoryId ? { categoryId } : {}),
        ...(brandId ? { brandId } : {}),
      },
      include: { brand: true, category: true, variants: true },
    });
    return NextResponse.json(updated);
  } catch (error) {
    console.error("PUT /api/admin/products error:", error);
    return NextResponse.json({ error: "Failed to update product" }, { status: 500 });
  }
}