import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});
const prisma = new PrismaClient({ adapter });

const categories = [
  "Top", "T-Shirt", "Anarkali", "Farsi Suit", "Salwar Kurta Set",
  "Sharara", "Corset", "Lehenga", "Ghaghra", "Saree",
  "Jewellery", "Makeup", "Skincare", "Sandals", "Slippers", "Shoes",
];

const brands = [
  "SajniMart Exclusive", "Dot & Key", "The Derma Co",
  "Biba", "Lakme", "Maybelline", "Metro Footwear",
];

const toSlug = (text: string) =>
  text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

async function main() {
  for (const name of categories) {
    await prisma.category.upsert({
      where: { slug: toSlug(name) },
      update: {},
      create: { name, slug: toSlug(name) },
    });
  }
  for (const name of brands) {
    await prisma.brand.upsert({
      where: { slug: toSlug(name) },
      update: {},
      create: { name, slug: toSlug(name) },
    });
  }
  console.log("SajniMart seeding completed!");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });