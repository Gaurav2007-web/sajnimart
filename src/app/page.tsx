export const revalidate = 60;
import { prisma } from "@/lib/prisma";
import HomeClient from "@/components/HomeClient";

export default async function HomePage() {
  const [categories, products] = await Promise.all([
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    prisma.product.findMany({
      include: { brand: true, category: true },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return <HomeClient categories={categories} products={products} />;
}