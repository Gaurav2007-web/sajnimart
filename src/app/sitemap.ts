import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://sajnimart.vercel.app";

  const staticPages = [
    "",
    "/about",
    "/contact",
    "/orders",
    "/refund-return",
    "/shipping",
    "/privacy",
    "/terms",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1 : 0.7,
  }));

  let productPages: MetadataRoute.Sitemap = [];
  try {
    const products = await prisma.product.findMany({
      select: { slug: true, createdAt: true },
    });
    productPages = products.map((p) => ({
      url: `${baseUrl}/product/${p.slug}`,
      lastModified: p.createdAt,
      changeFrequency: "daily" as const,
      priority: 0.9,
    }));
  } catch {
    productPages = [];
  }

  return [...staticPages, ...productPages];
}