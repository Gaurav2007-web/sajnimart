"use client";

import Link from "next/link";
import { useCart } from "@/components/CartContext";
import { Trash2, Plus, Minus, ShoppingBag, ArrowLeft } from "lucide-react";

export default function CartPage() {
  const { items, updateQty, removeFromCart, totalPrice, totalMrp, totalItems, clearCart } = useCart();
  const discount = totalMrp - totalPrice;

  return (
    <div className="min-h-screen bg-gray-50 py-6 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Link href="/" className="text-gray-600 hover:text-pink-600">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <h1 className="text-2xl font-bold text-gray-900">
              My Cart ({totalItems})
            </h1>
          </div>
          {items.length > 0 && (
            <button
              onClick={clearCart}
              className="text-xs font-medium text-red-600 hover:underline"
            >
              Clear Cart
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-lg p-12 text-center">
            <ShoppingBag className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <h2 className="text-lg font-semibold text-gray-800">Your cart is empty</h2>
            <p className="text-sm text-gray-500 mt-1 mb-5">
              Add Anarkali, Lehenga, Skincare or Sandals to get started!
            </p>
            <Link
              href="/"
              className="inline-block bg-pink-600 hover:bg-pink-700 text-white font-semibold px-6 py-2.5 rounded-md text-sm"
            >
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Cart Items */}
            <div className="lg:col-span-8 space-y-3">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="bg-white border border-gray-200 rounded-lg p-4 flex gap-4"
                >
                  <Link href={`/product/${item.slug}`} className="flex-shrink-0">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-24 h-28 object-cover rounded-md border"
                    />
                  </Link>
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <Link
                        href={`/product/${item.slug}`}
                        className="font-semibold text-gray-900 text-sm sm:text-base hover:text-pink-600 line-clamp-2"
                      >
                        {item.title}
                      </Link>
                      <p className="text-xs text-gray-500 mt-1">
                        {item.color && `Color: ${item.color}`}
                        {item.color && item.size && " • "}
                        {item.size && `Size: ${item.size}`}
                      </p>
                      <div className="flex items-baseline gap-2 mt-2">
                        <span className="font-bold text-gray-900">₹{item.price}</span>
                        <span className="text-xs text-gray-400 line-through">₹{item.mrp}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center border border-gray-300 rounded-md">
                        <button
                          onClick={() => updateQty(item.id, item.quantity - 1)}
                          className="p-1.5 hover:bg-gray-100"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-3 text-sm font-medium">{item.quantity}</span>
                        <button
                          onClick={() => updateQty(item.id, item.quantity + 1)}
                          className="p-1.5 hover:bg-gray-100"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="flex items-center gap-1 text-xs font-medium text-red-600 hover:underline"
                      >
                        <Trash2 className="w-4 h-4" />
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Price Summary */}
            <div className="lg:col-span-4">
              <div className="bg-white border border-gray-200 rounded-lg p-5 sticky top-4">
                <h2 className="text-sm font-bold text-gray-500 uppercase border-b pb-3 mb-3">
                  Price Details
                </h2>
                <div className="space-y-2.5 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-700">Price ({totalItems} items)</span>
                    <span className="font-medium">₹{totalMrp}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-700">Discount</span>
                    <span className="font-medium text-green-700">-₹{discount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-700">Delivery Charges</span>
                    <span className="font-medium text-green-700">FREE</span>
                  </div>
                  <div className="flex justify-between border-t pt-3 text-base font-bold text-gray-900">
                    <span>Total Amount</span>
                    <span>₹{totalPrice}</span>
                  </div>
                </div>
                {discount > 0 && (
                  <p className="text-xs font-medium text-green-700 mt-3">
                    You will save ₹{discount} on this order!
                  </p>
                )}
                <Link href="/checkout" className="block text-center w-full mt-5 bg-pink-600 hover:bg-pink-700 text-white font-semibold py-3 rounded-md shadow text-sm">PROCEED TO CHECKOUT</Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}