import Link from "next/link";
import { notFound } from "next/navigation";
import { Star } from "lucide-react";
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

  const similarProducts = await prisma.product.findMany({
    where: {
      categoryId: product.categoryId,
      id: { not: product.id },
    },
    include: {
      brand: { select: { name: true } },
    },
    take: 4,
    orderBy: { createdAt: "desc" },
  });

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

      {/* Similar Products */}
      {similarProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 py-8 mt-4 bg-white border border-gray-200 rounded-lg">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Similar Products</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {similarProducts.map((sp) => {
              const discountPct = Math.round(((sp.mrp - sp.sellingPrice) / sp.mrp) * 100);
              const hasReviews = sp.reviewCount > 0 && sp.avgRating > 0;
              return (
                <Link
                  key={sp.id}
                  href={`/product/${sp.slug}`}
                  className="bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition group"
                >
                  <div className="relative h-48 bg-gray-100 overflow-hidden">
                    <img
                      src={sp.images[0] || "https://via.placeholder.com/400x500?text=Klyra"}
                      alt={sp.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    {discountPct > 0 && (
                      <span className="absolute top-2 left-2 bg-green-700 text-white text-[11px] font-bold px-1.5 py-0.5 rounded">
                        {discountPct}% OFF
                      </span>
                    )}
                  </div>
                  <div className="p-3">
                    <p className="text-[11px] font-semibold text-gray-500 uppercase">
                      {sp.brand.name}
                    </p>
                    <h3 className="text-sm font-medium text-gray-900 line-clamp-2 mt-0.5">
                      {sp.title}
                    </h3>
                    <div className="flex items-center gap-1.5 mt-1">
                      {hasReviews ? (
                        <span className="inline-flex items-center gap-0.5 bg-green-700 text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
                          {sp.avgRating.toFixed(1)} <Star className="w-2.5 h-2.5 fill-white" />
                        </span>
                      ) : (
                        <span className="inline-flex items-center bg-pink-50 text-pink-700 border border-pink-200 text-[10px] font-semibold px-1.5 py-0.5 rounded">
                          New
                        </span>
                      )}
                    </div>
                    <div className="flex items-baseline gap-2 mt-1.5">
                      <span className="text-sm font-bold text-gray-900">₹{sp.sellingPrice}</span>
                      <span className="text-xs text-gray-400 line-through">₹{sp.mrp}</span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </main>
  );
}