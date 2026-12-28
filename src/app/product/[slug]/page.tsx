import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import ProductDetailsClient from "@/components/ProductDetailsClient";
import ProductReviewsAndQA from "@/components/ProductReviewsAndQA";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      brand: true,
      category: true,
      variants: true,
      reviews: {
        include: { user: { select: { name: true } } },
        orderBy: { createdAt: "desc" },
      },
      questions: {
        include: { user: { select: { name: true } } },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!product) {
    notFound();
  }

  const formattedProduct = {
    ...product,
    specifications: (product.specifications as Record<string, string>) || {},
  };

  return (
    <main className="min-h-screen bg-gray-50 py-4">
      <ProductDetailsClient product={formattedProduct} />
      <ProductReviewsAndQA
        productId={product.id}
        initialReviews={product.reviews}
        initialQuestions={product.questions}
      />
    </main>
  );
}