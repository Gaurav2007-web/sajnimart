"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/components/CartContext";
import {
  Star,
  ShoppingCart,
  Zap,
  Heart,
  MapPin,
  ShieldCheck,
  RotateCcw,
  Truck,
  CheckCircle2,
} from "lucide-react";

type Variant = {
  id: string;
  size: string | null;
  color: string | null;
  colorHex: string | null;
  price: number | null;
  stock: number;
  imageUrl: string | null;
};

type ProductData = {
  id: string;
  slug: string;
  title: string;
  description: string;
  highlights: string[];
  specifications: Record<string, string>;
  mrp: number;
  sellingPrice: number;
  images: string[];
  isCodAvailable: boolean;
  returnDays: number;
  avgRating: number;
  reviewCount: number;
  brand: { name: string };
  category: { name: string };
  variants: Variant[];
};

export default function ProductDetailsClient({ product }: { product: ProductData }) {
  const router = useRouter();
  const { addToCart } = useCart();

  const [selectedImage, setSelectedImage] = useState(
    product.images[0] || "https://via.placeholder.com/600x750?text=SajniMart"
  );
  const [selectedSize, setSelectedSize] = useState<string | null>(
    product.variants.find((v) => v.size)?.size || null
  );
  const [selectedColor, setSelectedColor] = useState<string | null>(
    product.variants.find((v) => v.color)?.color || null
  );
  const [pincode, setPincode] = useState("");
  const [deliveryMsg, setDeliveryMsg] = useState<string | null>(null);
  const [wishlisted, setWishlisted] = useState(false);
  const [added, setAdded] = useState(false);

  const uniqueSizes = Array.from(
    new Set(product.variants.map((v) => v.size).filter(Boolean))
  ) as string[];

  const uniqueColors = Array.from(
    new Map(
      product.variants
        .filter((v) => v.color)
        .map((v) => [v.color, { name: v.color!, hex: v.colorHex || "#000000" }])
    ).values()
  );

  const activeVariant = product.variants.find(
    (v) =>
      (!selectedSize || v.size === selectedSize) &&
      (!selectedColor || v.color === selectedColor)
  );

  const displayPrice = activeVariant?.price ?? product.sellingPrice;
  const discountPct = Math.round(((product.mrp - displayPrice) / product.mrp) * 100);
  const hasReviews = product.reviewCount > 0 && product.avgRating > 0;

  const handleAddToCart = () => {
    const cartItemId = `${product.id}-${selectedSize || "default"}-${selectedColor || "default"}`;
    addToCart({
      id: cartItemId,
      productId: product.id,
      title: product.title,
      slug: product.slug,
      image: selectedImage,
      price: displayPrice,
      mrp: product.mrp,
      size: selectedSize,
      color: selectedColor,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const handleBuyNow = () => {
    handleAddToCart();
    router.push("/cart");
  };

  const handleCheckPincode = () => {
    if (!/^\d{6}$/.test(pincode)) {
      setDeliveryMsg("Please enter a valid 6-digit Indian pincode.");
      return;
    }
    setDeliveryMsg(
      `Delivery available to ${pincode} in 3-5 days. ${
        product.isCodAvailable ? "Cash on Delivery available." : "Prepaid only."
      }`
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 bg-white">
      {/* Breadcrumb */}
      <p className="text-xs text-gray-500 mb-4">
        Home / {product.category.name} / {product.brand.name} /{" "}
        <span className="text-gray-800 font-medium">{product.title}</span>
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* LEFT COLUMN: Gallery + Action Buttons */}
        <div className="lg:col-span-5 lg:sticky lg:top-4 self-start">
          <div className="flex flex-col-reverse sm:flex-row gap-3">
            {/* Thumbnails */}
            <div className="flex sm:flex-col gap-2 overflow-x-auto sm:w-20">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(img)}
                  className={`border-2 rounded-md overflow-hidden flex-shrink-0 w-16 h-20 ${
                    selectedImage === img ? "border-pink-600" : "border-gray-200"
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>

            {/* Main Image */}
            <div className="relative flex-1 border border-gray-200 rounded-lg overflow-hidden bg-gray-50 group">
              <img
                src={selectedImage}
                alt={product.title}
                className="w-full h-[460px] object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <button
                onClick={() => setWishlisted(!wishlisted)}
                className="absolute top-3 right-3 p-2 bg-white rounded-full shadow-md"
                aria-label="Add to wishlist"
              >
                <Heart
                  className={`w-5 h-5 ${
                    wishlisted ? "fill-pink-600 text-pink-600" : "text-gray-500"
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Add to Cart & Buy Now */}
          <div className="grid grid-cols-2 gap-3 mt-4">
            <button
              onClick={handleAddToCart}
              className={`flex items-center justify-center gap-2 text-white font-semibold py-3.5 rounded-md shadow transition ${
                added ? "bg-green-600 hover:bg-green-700" : "bg-amber-500 hover:bg-amber-600"
              }`}
            >
              <ShoppingCart className="w-5 h-5" />
              {added ? "ADDED TO CART ✓" : "ADD TO CART"}
            </button>
            <button
              onClick={handleBuyNow}
              className="flex items-center justify-center gap-2 bg-pink-600 hover:bg-pink-700 text-white font-semibold py-3.5 rounded-md shadow transition"
            >
              <Zap className="w-5 h-5" />
              BUY NOW
            </button>
          </div>
        </div>

        {/* RIGHT COLUMN: Product Details */}
        <div className="lg:col-span-7 space-y-5">
          <div>
            <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide">
              {product.brand.name}
            </p>
            <h1 className="text-xl sm:text-2xl font-semibold text-gray-900 mt-1">
              {product.title}
            </h1>

            {/* Rating Badge */}
            <div className="flex items-center gap-3 mt-2">
              {hasReviews ? (
                <>
                  <span className="inline-flex items-center gap-1 bg-green-700 text-white text-xs font-bold px-2 py-0.5 rounded">
                    {product.avgRating.toFixed(1)}{" "}
                    <Star className="w-3 h-3 fill-white" />
                  </span>
                  <span className="text-sm text-gray-500">
                    {product.reviewCount} Ratings & Reviews
                  </span>
                </>
              ) : (
                <span className="inline-flex items-center bg-pink-50 text-pink-700 border border-pink-200 text-xs font-semibold px-2.5 py-0.5 rounded">
                  New
                </span>
              )}
            </div>
          </div>

          {/* Pricing */}
          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-bold text-gray-900">₹{displayPrice}</span>
            <span className="text-base text-gray-400 line-through">₹{product.mrp}</span>
            {discountPct > 0 && (
              <span className="text-base font-semibold text-green-700">
                {discountPct}% off
              </span>
            )}
          </div>

          {/* Color Variants */}
          {uniqueColors.length > 0 && (
            <div>
              <p className="text-sm font-semibold text-gray-700 mb-2">
                Color: <span className="text-gray-900">{selectedColor}</span>
              </p>
              <div className="flex gap-2">
                {uniqueColors.map((c) => (
                  <button
                    key={c.name}
                    onClick={() => setSelectedColor(c.name)}
                    className={`w-8 h-8 rounded-full border-2 ${
                      selectedColor === c.name ? "border-pink-600 scale-110" : "border-gray-300"
                    }`}
                    style={{ backgroundColor: c.hex }}
                    title={c.name}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Size Variants */}
          {uniqueSizes.length > 0 && (
            <div>
              <p className="text-sm font-semibold text-gray-700 mb-2">
                Select Size / Variant
              </p>
              <div className="flex flex-wrap gap-2">
                {uniqueSizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`px-4 py-2 border rounded-md text-sm font-medium ${
                      selectedSize === size
                        ? "border-pink-600 bg-pink-50 text-pink-700"
                        : "border-gray-300 text-gray-700 hover:border-gray-500"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Pincode Checker */}
          <div className="border border-gray-200 rounded-lg p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-gray-800 mb-2">
              <MapPin className="w-4 h-4 text-pink-600" />
              Check Delivery & COD
            </div>
            <div className="flex gap-2 max-w-sm">
              <input
                type="text"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
                placeholder="Enter 6-digit pincode"
                className="flex-1 border border-gray-300 rounded-md px-3 py-2 text-sm outline-none focus:border-pink-600"
              />
              <button
                onClick={handleCheckPincode}
                className="px-4 py-2 bg-gray-900 text-white text-sm font-medium rounded-md hover:bg-gray-800"
              >
                Check
              </button>
            </div>
            {deliveryMsg && (
              <p className="text-xs text-green-700 mt-2 flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" />
                {deliveryMsg}
              </p>
            )}
          </div>

          {/* Trust Badges */}
          <div className="grid grid-cols-3 gap-3 border-y border-gray-200 py-4 text-center text-xs text-gray-700">
            <div className="flex flex-col items-center gap-1">
              <RotateCcw className="w-5 h-5 text-pink-600" />
              <span>{product.returnDays} Days Easy Return</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <ShieldCheck className="w-5 h-5 text-pink-600" />
              <span>100% Original</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <Truck className="w-5 h-5 text-pink-600" />
              <span>{product.isCodAvailable ? "COD Available" : "Fast Shipping"}</span>
            </div>
          </div>

          {/* Highlights */}
          {product.highlights.length > 0 && (
            <div>
              <h2 className="text-base font-semibold text-gray-900 mb-2">Highlights</h2>
              <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
                {product.highlights.map((h, i) => (
                  <li key={i}>{h}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Description */}
          <div>
            <h2 className="text-base font-semibold text-gray-900 mb-2">Product Description</h2>
            <p className="text-sm text-gray-700 leading-relaxed">{product.description}</p>
          </div>

          {/* Specifications Table */}
          {Object.keys(product.specifications || {}).length > 0 && (
            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <h2 className="text-base font-semibold text-gray-900 bg-gray-50 px-4 py-3 border-b">
                Specifications
              </h2>
              <table className="w-full text-sm">
                <tbody>
                  {Object.entries(product.specifications).map(([key, val]) => (
                    <tr key={key} className="border-b last:border-b-0">
                      <td className="px-4 py-2.5 text-gray-500 w-1/3 bg-gray-50/50">{key}</td>
                      <td className="px-4 py-2.5 text-gray-900 font-medium">{String(val)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}