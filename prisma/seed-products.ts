import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});
const prisma = new PrismaClient({ adapter });

async function main() {
  const anarkaliCat = await prisma.category.findUnique({ where: { slug: "anarkali" } });
  const skincareCat = await prisma.category.findUnique({ where: { slug: "skincare" } });
  const lehengaCat = await prisma.category.findUnique({ where: { slug: "lehenga" } });
  const sandalsCat = await prisma.category.findUnique({ where: { slug: "sandals" } });

  const sajniBrand = await prisma.brand.findUnique({ where: { slug: "sajnimart-exclusive" } });
  const dotKeyBrand = await prisma.brand.findUnique({ where: { slug: "dot-key" } });
  const metroBrand = await prisma.brand.findUnique({ where: { slug: "metro-footwear" } });

  if (!anarkaliCat || !skincareCat || !lehengaCat || !sandalsCat || !sajniBrand || !dotKeyBrand || !metroBrand) {
    throw new Error("Categories/Brands missing. Run prisma/seed.ts first.");
  }

  const products = [
    {
      title: "Royal Maroon Embroidered Anarkali Suit Set with Dupatta",
      slug: "royal-maroon-embroidered-anarkali-suit",
      description: "Premium festive Anarkali suit crafted in rich Georgette with delicate zari embroidery, paired with matching churidar and scalloped organza dupatta. Perfect for weddings, festivals, and family functions.",
      highlights: [
        "Fabric: Heavy Faux Georgette with soft silk lining",
        "Work: Golden Zari & Sequin Embroidery",
        "Includes: 1 Anarkali Kurta, 1 Bottom, 1 Dupatta",
        "Care: Dry Clean Recommended",
      ],
      specifications: {
        Fabric: "Georgette",
        Pattern: "Embroidered",
        Neck: "Round Neck",
        Sleeves: "Full Sleeves",
        Occasion: "Festive & Wedding",
      },
      mrp: 3999,
      sellingPrice: 1899,
      images: [
        "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800&q=80",
        "https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=800&q=80",
      ],
      isFeatured: true,
      avgRating: 4.6,
      reviewCount: 128,
      categoryId: anarkaliCat.id,
      brandId: sajniBrand.id,
      variants: [
        { sku: "SM-ANR-S-MRN", size: "S", color: "Maroon", colorHex: "#800000", stock: 10 },
        { sku: "SM-ANR-M-MRN", size: "M", color: "Maroon", colorHex: "#800000", stock: 15 },
        { sku: "SM-ANR-L-MRN", size: "L", color: "Maroon", colorHex: "#800000", stock: 8 },
        { sku: "SM-ANR-XL-MRN", size: "XL", color: "Maroon", colorHex: "#800000", stock: 5 },
      ],
    },
    {
      title: "Dot & Key Vitamin C + E Super Bright Sunscreen SPF 50+",
      slug: "dot-and-key-vitamin-c-sunscreen-spf50",
      description: "Lightweight, water-light sunscreen infused with Triple Vitamin C and Sicilian Blood Orange to brighten skin while protecting against UVA/UVB & blue light. Zero white cast.",
      highlights: [
        "SPF 50+ PA+++ Broad Spectrum Protection",
        "Enriched with Triple Vitamin C & Vitamin E",
        "No White Cast, Non-Sticky Water-Light Texture",
        "Suitable for All Skin Types",
      ],
      specifications: {
        Brand: "Dot & Key",
        Quantity: "50g",
        "Skin Type": "All Skin Types",
        SPF: "50+ PA+++",
        Finish: "Dewy & Non-Greasy",
      },
      mrp: 495,
      sellingPrice: 399,
      images: [
        "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=800&q=80",
        "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800&q=80",
      ],
      isFeatured: true,
      avgRating: 4.5,
      reviewCount: 542,
      categoryId: skincareCat.id,
      brandId: dotKeyBrand.id,
      variants: [
        { sku: "DK-SUN-50G", size: "50g", color: "Default", colorHex: "#f59e0b", stock: 30, price: 399 },
        { sku: "DK-SUN-80G", size: "80g", color: "Default", colorHex: "#f59e0b", stock: 20, price: 549 },
      ],
    },
    {
      title: "Designer Pink Bridal Lehenga Choli with Heavy Flare",
      slug: "designer-pink-bridal-lehenga-choli",
      description: "Stunning semi-stitched pink lehenga choli featuring intricate floral thread work and mirror detailing, paired with a matching embroidered blouse and net dupatta.",
      highlights: [
        "Lehenga Flare: 3.5 meters full ghera",
        "Work: Mirror & Resham Thread Embroidery",
        "Includes: Semi-stitched Lehenga, Unstitched Blouse, Dupatta",
      ],
      specifications: {
        Fabric: "Net & Silk",
        Type: "Semi-Stitched",
        Color: "Rani Pink",
        Occasion: "Bridal & Reception",
      },
      mrp: 8999,
      sellingPrice: 4299,
      images: [
        "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800&q=80",
      ],
      isFeatured: true,
      avgRating: 4.8,
      reviewCount: 74,
      categoryId: lehengaCat.id,
      brandId: sajniBrand.id,
      variants: [
        { sku: "SM-LEH-FREE-PNK", size: "Free Size", color: "Rani Pink", colorHex: "#db2777", stock: 6 },
      ],
    },
    {
      title: "Golden Ethnic Block Heel Wedges Sandals",
      slug: "golden-ethnic-block-heel-sandals",
      description: "Comfortable padded footbed ethnic sandals in shimmering gold finish. Designed to pair effortlessly with sarees, kurtas, lehengas, and sharara sets.",
      highlights: [
        "Cushioned memory-foam sole for all-day comfort",
        "Anti-slip TPR outsole",
        "Heel Height: 2 inches (Block Heel)",
      ],
      specifications: {
        Material: "Synthetic Leather",
        "Heel Type": "Block Heel",
        Color: "Gold",
        Occasion: "Ethnic & Party",
      },
      mrp: 1599,
      sellingPrice: 799,
      images: [
        "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=800&q=80",
      ],
      isFeatured: true,
      avgRating: 4.4,
      reviewCount: 91,
      categoryId: sandalsCat.id,
      brandId: metroBrand.id,
      variants: [
        { sku: "MF-SND-UK5-GLD", size: "UK 5", color: "Gold", colorHex: "#d4af37", stock: 10 },
        { sku: "MF-SND-UK6-GLD", size: "UK 6", color: "Gold", colorHex: "#d4af37", stock: 12 },
        { sku: "MF-SND-UK7-GLD", size: "UK 7", color: "Gold", colorHex: "#d4af37", stock: 7 },
      ],
    },
  ];

  for (const p of products) {
    const { variants, ...productData } = p;
    await prisma.product.upsert({
      where: { slug: p.slug },
      update: {},
      create: {
        ...productData,
        variants: {
          create: variants,
        },
      },
    });
  }

  console.log("Sample products seeded successfully!");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });