"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useCart } from "@/components/CartContext";
import { ShoppingBag, Search, Star, Package, X, Heart, SlidersHorizontal, User } from "lucide-react";

type Category = {
  id: string;
  name: string;
  slug: string;
};

type Product = {
  id: string;
  title: string;
  slug: string;
  mrp: number;
  sellingPrice: number;
  images: string[];
  avgRating: number;
  reviewCount: number;
  brand: { name: string };
  category: { id: string; name: string; slug: string };
};

export default function HomeClient({
  categories,
  products,
}: {
  categories: Category[];
  products: Product[];
}) {
  const { totalItems } = useCart();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [priceFilter, setPriceFilter] = useState<string>("all");
  const [minRating, setMinRating] = useState<number>(0);
  const [sortBy, setSortBy] = useState<string>("featured");
  const [authUser, setAuthUser] = useState<{ name: string; role: string } | null>(null);
  const [saleMode, setSaleMode] = useState<"bye2026" | "newyear2027">("bye2026");
  const [timeLeft, setTimeLeft] = useState("Tonight");
  const [copiedCode, setCopiedCode] = useState(false);

  useEffect(() => {
    const newYearTs = new Date("2027-01-01T00:00:00+05:30").getTime();
    const updateTimer = () => {
      const now = Date.now();
      if (now < newYearTs) {
        setSaleMode("bye2026");
        const diff = newYearTs - now;
        const h = Math.floor(diff / 3600000);
        const m = Math.floor((diff % 3600000) / 60000);
        const s = Math.floor((diff % 60000) / 1000);
        setTimeLeft(`${String(h).padStart(2, "0")}h ${String(m).padStart(2, "0")}m ${String(s).padStart(2, "0")}s`);
      } else {
        setSaleMode("newyear2027");
        setTimeLeft("LIVE NOW");
      }
    };
    updateTimer();
    const timer = setInterval(updateTimer, 1000);
    return () => clearInterval(timer);
  }, []);

  const activeCoupon = saleMode === "bye2026" ? "BYE2026" : "NEWYEAR27";
  const handleCopyCoupon = () => {
    navigator.clipboard?.writeText(activeCoupon);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1800);
  };

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.user) setAuthUser({ name: data.user.name, role: data.user.role });
      })
      .catch(() => {});
  }, []);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      const matchesCategory =
        selectedCategory === "all" || p.category.slug === selectedCategory;
      const matchesSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.brand.name.toLowerCase().includes(q) ||
        p.category.name.toLowerCase().includes(q);
      const matchesPrice =
        priceFilter === "all" ||
        (priceFilter === "under500" && p.sellingPrice < 500) ||
        (priceFilter === "500to2000" && p.sellingPrice >= 500 && p.sellingPrice <= 2000) ||
        (priceFilter === "above2000" && p.sellingPrice > 2000);
      const hasReviews = p.reviewCount > 0 && p.avgRating > 0;
      const matchesRating = minRating === 0 || (hasReviews && p.avgRating >= minRating);

      return matchesCategory && matchesSearch && matchesPrice && matchesRating;
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => a.sellingPrice - b.sellingPrice);
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => b.sellingPrice - a.sellingPrice);
    }
    if (sortBy === "rating-desc") {
      return [...list].sort((a, b) => {
        const ra = a.reviewCount > 0 ? a.avgRating : 0;
        const rb = b.reviewCount > 0 ? b.avgRating : 0;
        return rb - ra;
      });
    }
    return list;
  }, [products, searchQuery, selectedCategory, priceFilter, minRating, sortBy]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header / Navbar */}
      <header className="bg-white border-b sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <Link
            href="/"
            onClick={() => {
              setSearchQuery("");
              setSelectedCategory("all");
              setPriceFilter("all");
              setMinRating(0);
              setSortBy("featured");
            }}
            className="text-2xl font-extrabold text-pink-600 tracking-tight flex-shrink-0"
          >
            Kly<span className="text-gray-900">ra</span>
          </Link>

          <div className="flex-1 max-w-xl flex items-center bg-gray-100 rounded-lg px-3 py-2 border border-transparent focus-within:border-pink-500">
            <Search className="w-4 h-4 text-gray-500 mr-2 flex-shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Anarkali, Lehenga, Saree, Dot & Key, Sandals..."
              className="bg-transparent text-sm w-full outline-none"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="text-gray-400 hover:text-gray-700"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-4 text-sm font-medium text-gray-700 flex-shrink-0">
            {authUser ? (
              <Link
                href={authUser.role === "DELIVERY" ? "/delivery" : authUser.role === "ADMIN" ? "/admin" : "/account"}
                className="flex items-center gap-1.5 bg-pink-50 border border-pink-200 text-pink-700 px-2.5 py-1 rounded-full text-xs font-semibold hover:bg-pink-100"
              >
                <User className="w-3.5 h-3.5" />
                <span className="max-w-[90px] truncate">{authUser.name.split(" ")[0]}</span>
              </Link>
            ) : (
              <Link href="/login" className="flex items-center gap-1 hover:text-pink-600">
                <User className="w-4 h-4" />
                <span>Login</span>
              </Link>
            )}
            <Link href="/wishlist" className="hidden sm:flex items-center gap-1 hover:text-pink-600">
              <Heart className="w-4 h-4" />
              <span>Wishlist</span>
            </Link>
            <Link href="/orders" className="hidden sm:flex items-center gap-1 hover:text-pink-600">
              <Package className="w-4 h-4" />
              <span>Orders</span>
            </Link>
            <Link href="/cart" aria-label="Shopping Cart" className="relative flex items-center gap-1.5 hover:text-pink-600">
              <ShoppingBag className="w-5 h-5" />
              <span className="hidden sm:inline">Cart</span>
              {totalItems > 0 && (
                <span className="absolute -top-2 -right-2 bg-pink-600 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </Link>
          </div>
        </div>
      </header>

      {/* Auto-switching Festive Banner: Bye 2026 (Today) -> New Year 2027 (From 1 Jan) */}
      <div
        className={`text-white text-center py-2 px-3 sm:px-4 text-xs sm:text-sm font-semibold flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1.5 ${
          saleMode === "bye2026"
            ? "bg-gradient-to-r from-rose-600 via-pink-600 to-amber-500"
            : "bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600"
        }`}
      >
        <span>
          {saleMode === "bye2026"
            ? "👋 Bye 2026! Last-Day Year-End Sale"
            : "🎉 Happy New Year 2027! Mega Welcome Sale"}
        </span>
        <span className="bg-black/25 px-2 py-0.5 rounded font-mono text-[11px]">
          {saleMode === "bye2026" ? `Ends in ${timeLeft}` : "NEW YEAR SPECIAL"}
        </span>
        <button
          onClick={handleCopyCoupon}
          className="bg-white text-gray-900 hover:bg-gray-100 px-2.5 py-0.5 rounded text-[11px] font-bold transition"
          title="Click to copy coupon"
        >
          {copiedCode ? "✓ Copied!" : `Code: ${activeCoupon}`}
        </button>
      </div>

      {/* Amazon-style Quick Deal Cards */}
      <main>
      <section className="max-w-7xl mx-auto px-4 pt-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-3.5">
          <button
            onClick={() => { setPriceFilter("under500"); setMinRating(0); setSortBy("price-asc"); }}
            className="text-left rounded-xl p-3 sm:p-4 text-white bg-gradient-to-br from-emerald-600 to-teal-700 hover:opacity-95 shadow-sm transition"
          >
            <p className="text-[11px] uppercase tracking-wide opacity-90">Budget Buys</p>
            <p className="text-base sm:text-lg font-extrabold mt-0.5">Under ₹499</p>
            <p className="text-[11px] mt-1 opacity-90">Skincare & Daily Wear →</p>
          </button>

          <button
            onClick={() => { setPriceFilter("500to2000"); setMinRating(0); setSortBy("featured"); }}
            className="text-left rounded-xl p-3 sm:p-4 text-white bg-gradient-to-br from-rose-600 to-pink-600 hover:opacity-95 shadow-sm transition"
          >
            <p className="text-[11px] uppercase tracking-wide opacity-90">Festive Picks</p>
            <p className="text-base sm:text-lg font-extrabold mt-0.5">₹500 – ₹2000</p>
            <p className="text-[11px] mt-1 opacity-90">Ethnic, Suits & Heels →</p>
          </button>

          <button
            onClick={() => { setPriceFilter("all"); setMinRating(4); setSortBy("rating-desc"); }}
            className="text-left rounded-xl p-3 sm:p-4 text-white bg-gradient-to-br from-amber-500 to-orange-600 hover:opacity-95 shadow-sm transition"
          >
            <p className="text-[11px] uppercase tracking-wide opacity-90">Most Loved</p>
            <p className="text-base sm:text-lg font-extrabold mt-0.5">Top Rated 4★+</p>
            <p className="text-[11px] mt-1 opacity-90">Bestselling Picks →</p>
          </button>

          <button
            onClick={handleCopyCoupon}
            className="text-left rounded-xl p-3 sm:p-4 text-white bg-gradient-to-br from-purple-600 to-indigo-700 hover:opacity-95 shadow-sm transition"
          >
            <p className="text-[11px] uppercase tracking-wide opacity-90">
              {saleMode === "bye2026" ? "Bye 2026 Offer" : "New Year 2027"}
            </p>
            <p className="text-base sm:text-lg font-extrabold mt-0.5">{activeCoupon}</p>
            <p className="text-[11px] mt-1 opacity-90">
              {copiedCode ? "Copied to clipboard!" : "Tap to Copy Coupon →"}
            </p>
          </button>
        </div>
      </section>

      {/* Hero Banner */}
      <section className="bg-gradient-to-r from-pink-600 via-rose-500 to-amber-500 text-white py-10 px-4">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl sm:text-4xl font-extrabold">
            Fashion, Beauty & Footwear — Ek Hi Jagah
          </h1>
          <p className="mt-2 text-sm sm:text-base text-pink-50 max-w-2xl">
            Shop Anarkali, Farsi Suit, Salwar Kurta Set, Lehenga, Saree, Jewellery, Skincare (Dot & Key, The Derma Co), Sandals & more.
          </p>
        </div>
      </section>

      {/* Categories Filter Strip */}
      <section className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex gap-2 overflow-x-auto pb-2 snap-x snap-mandatory scroll-smooth">
          <button
            onClick={() => setSelectedCategory("all")}
            className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium border transition ${
              selectedCategory === "all"
                ? "bg-pink-600 text-white border-pink-600"
                : "bg-white text-gray-800 border-gray-200 hover:border-pink-600"
            }`}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.slug)}
              className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium border transition ${
                selectedCategory === cat.slug
                  ? "bg-pink-600 text-white border-pink-600"
                  : "bg-white text-gray-800 border-gray-200 hover:border-pink-600 hover:text-pink-600"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Advanced Filter & Sort Bar */}
        <div className="mt-4 bg-white border border-gray-200 rounded-lg p-3 flex flex-wrap items-center justify-between gap-3 text-sm">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-600 uppercase mr-1">
              <SlidersHorizontal className="w-3.5 h-3.5 text-pink-600" />
              Filters:
            </span>
            <select aria-label="Filter by price"
              value={priceFilter}
              onChange={(e) => setPriceFilter(e.target.value)}
              className="border border-gray-300 rounded-md px-2.5 py-1.5 text-xs font-medium bg-gray-50"
            >
              <option value="all">All Prices</option>
              <option value="under500">Under ₹500</option>
              <option value="500to2000">₹500 – ₹2,000</option>
              <option value="above2000">Above ₹2,000</option>
            </select>
            <select aria-label="Filter by rating"
              value={minRating}
              onChange={(e) => setMinRating(Number(e.target.value))}
              className="border border-gray-300 rounded-md px-2.5 py-1.5 text-xs font-medium bg-gray-50"
            >
              <option value={0}>All Ratings</option>
              <option value={4}>4★ & above</option>
              <option value={4.5}>4.5★ & above</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500 font-medium">Sort:</span>
            <select aria-label="Sort products"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="border border-gray-300 rounded-md px-2.5 py-1.5 text-xs font-medium bg-gray-50"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating-desc">Top Rated</option>
            </select>
          </div>
        </div>
      </section>

      {/* Products Grid */}
      <section className="max-w-7xl mx-auto px-4 pb-12">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900">
            {selectedCategory === "all"
              ? searchQuery
                ? `Search results for "${searchQuery}"`
                : "Trending Products"
              : `${categories.find((c) => c.slug === selectedCategory)?.name || "Products"}`}
          </h2>
          <span className="text-xs font-medium text-gray-500">
            {filteredProducts.length} items
          </span>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-lg p-12 text-center">
            <p className="text-gray-700 font-semibold">No products match your filters</p>
            <button
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("all");
                setPriceFilter("all");
                setMinRating(0);
              }}
              className="mt-4 bg-pink-600 text-white text-sm font-semibold px-5 py-2 rounded-md"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredProducts.map((product) => {
              const discountPct = Math.round(
                ((product.mrp - product.sellingPrice) / product.mrp) * 100
              );
              const hasReviews = product.reviewCount > 0 && product.avgRating > 0;
              return (
                <Link
                  key={product.id}
                  href={`/product/${product.slug}`}
                  className="bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition group"
                >
                  <div className="relative h-56 sm:h-64 bg-gray-100 overflow-hidden">
                    <img
                      src={product.images[0] || "https://via.placeholder.com/400x500"}
                      alt={product.title}
                      width={400} height={400} loading="lazy" decoding="async" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    {discountPct > 0 && (
                      <span className="absolute top-2 left-2 bg-green-700 text-white text-xs font-bold px-2 py-0.5 rounded">
                        {discountPct}% OFF
                      </span>
                    )}
                  </div>

                  <div className="p-3">
                    <p className="text-xs font-semibold text-gray-500 uppercase">
                      {product.brand.name}
                    </p>
                    <h3 className="text-sm font-medium text-gray-900 line-clamp-2 mt-0.5">
                      {product.title}
                    </h3>
                    <div className="flex items-center gap-1.5 mt-1.5">
                      {hasReviews ? (
                        <>
                          <span className="inline-flex items-center gap-0.5 bg-green-700 text-white text-[11px] font-bold px-1.5 py-0.5 rounded">
                            {product.avgRating.toFixed(1)}{" "}
                            <Star className="w-2.5 h-2.5 fill-white" />
                          </span>
                          <span className="text-xs text-gray-600">({product.reviewCount})</span>
                        </>
                      ) : (
                        <span className="inline-flex items-center bg-pink-50 text-pink-700 border border-pink-200 text-[11px] font-semibold px-2 py-0.5 rounded">
                          New
                        </span>
                      )}
                    </div>
                    <div className="flex items-baseline gap-2 mt-2">
                      <span className="text-base font-bold text-gray-900">
                        ₹{product.sellingPrice}
                      </span>
                      <span className="text-xs text-gray-600 line-through">
                        ₹{product.mrp}
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
      </main>
    </div>
  );
}