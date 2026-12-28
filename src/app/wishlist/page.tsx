"use client";

import Link from "next/link";
import { useWishlist } from "@/components/WishlistContext";
import { useCart } from "@/components/CartContext";
import { ArrowLeft, Heart, ShoppingCart, Trash2 } from "lucide-react";

export default function WishlistPage() {
  const { items, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();

  const moveToCart = (item: (typeof items)[0]) => {
    addToCart({
      id: `${item.id}-default-default`,
      productId: item.id,
      title: item.title,
      slug: item.slug,
      image: item.image,
      price: item.price,
      mrp: item.mrp,
    });
    removeFromWishlist(item.id);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-6 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/" className="text-gray-600 hover:text-pink-600">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">
            My Wishlist ({items.length})
          </h1>
        </div>

        {items.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-lg p-12 text-center">
            <Heart className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <h2 className="text-lg font-semibold text-gray-800">Your wishlist is empty</h2>
            <p className="text-sm text-gray-500 mt-1 mb-5">
              Tap the heart icon on any product to save it here!
            </p>
            <Link
              href="/"
              className="inline-block bg-pink-600 hover:bg-pink-700 text-white font-semibold px-6 py-2.5 rounded-md text-sm"
            >
              Explore Products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {items.map((item) => (
              <div
                key={item.id}
                className="bg-white border border-gray-200 rounded-lg overflow-hidden flex flex-col"
              >
                <Link href={`/product/${item.slug}`} className="block h-52 bg-gray-100">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                </Link>
                <div className="p-3 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-[11px] font-semibold text-gray-500 uppercase">
                      {item.brand}
                    </p>
                    <Link
                      href={`/product/${item.slug}`}
                      className="text-sm font-medium text-gray-900 line-clamp-2 hover:text-pink-600 mt-0.5"
                    >
                      {item.title}
                    </Link>
                    <div className="flex items-baseline gap-2 mt-1.5">
                      <span className="font-bold text-gray-900">₹{item.price}</span>
                      <span className="text-xs text-gray-400 line-through">₹{item.mrp}</span>
                    </div>
                  </div>

                  <div className="flex gap-2 mt-3">
                    <button
                      onClick={() => moveToCart(item)}
                      className="flex-1 flex items-center justify-center gap-1 bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold py-2 rounded"
                    >
                      <ShoppingCart className="w-3.5 h-3.5" />
                      Move
                    </button>
                    <button
                      onClick={() => removeFromWishlist(item.id)}
                      className="p-2 border border-gray-200 text-red-600 hover:bg-red-50 rounded"
                      aria-label="Remove"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}