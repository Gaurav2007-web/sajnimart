"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Script from "next/script";
import { useCart } from "@/components/CartContext";
import { ArrowLeft, CheckCircle2, MapPin, ShieldCheck, Tag, Truck } from "lucide-react";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

export default function CheckoutPage() {
  const { items, totalPrice, totalMrp, totalItems, clearCart } = useCart();
  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    pincode: "",
    city: "",
    state: "",
    line1: "",
    landmark: "",
  });
  const [savedAddresses, setSavedAddresses] = useState<
    { id: string; fullName: string; phone: string; line1: string; landmark?: string | null; city: string; state: string; pincode: string }[]
  >([]);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.user?.addresses?.length) {
          setSavedAddresses(data.user.addresses);
        }
      })
      .catch(() => {});
  }, []);
  const [paymentMethod, setPaymentMethod] = useState<"COD" | "ONLINE">("COD");
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number } | null>(null);
  const [couponMsg, setCouponMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [orderNumber, setOrderNumber] = useState<string | null>(null);

  const mrpDiscount = totalMrp - totalPrice;
  const couponDiscount = appliedCoupon?.discount || 0;
  const finalPayable = Math.max(0, totalPrice - couponDiscount);

  const handleApplyCoupon = () => {
    const code = couponInput.trim().toUpperCase();
    if ((code === "SAJNI10" || code === "KLYRA10")) {
      const disc = Math.round(totalPrice * 0.1);
      setAppliedCoupon({ code, discount: disc });
      setCouponMsg(`${code} applied! Extra ₹${disc} off.`);
    } else if (code === "WELCOME100") {
      const disc = Math.min(100, totalPrice);
      setAppliedCoupon({ code, discount: disc });
      setCouponMsg(`WELCOME100 applied! Extra ₹${disc} off.`);
    } else {
      setAppliedCoupon(null);
      setCouponMsg("Invalid coupon. Enter coupon code (e.g. BYE2026).");
    }
  };

  const saveOrderToDb = async (method: "COD" | "ONLINE") => {
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customer: form,
        items,
        paymentMethod: method,
        couponCode: appliedCoupon?.code || "",
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Order failed");
    setOrderNumber(data.orderNumber);
      try {
        localStorage.setItem("klyra_last_phone", form.phone);
        const prev = JSON.parse(localStorage.getItem("klyra_recent_orders") || "[]");
        const updated = [data.orderNumber, ...prev.filter((id: string) => id !== data.orderNumber)].slice(0, 10);
        localStorage.setItem("klyra_recent_orders", JSON.stringify(updated));
      } catch {}
    clearCart();
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (paymentMethod === "COD") {
        await saveOrderToDb("COD");
        return;
      }

      // Online Razorpay flow
      const rzpRes = await fetch("/api/razorpay/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })), couponCode: appliedCoupon?.code || "" }),
      });
      const rzpData = await rzpRes.json();

      if (!rzpRes.ok) {
        throw new Error(rzpData.error || "Could not start Razorpay payment.");
      }

      if (!window.Razorpay) {
        throw new Error("Razorpay checkout script failed to load.");
      }

      const razorpay = new window.Razorpay({
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: rzpData.amount,
        currency: rzpData.currency,
        name: "Klyra",
        description: "Order Payment",
        order_id: rzpData.orderId,
        prefill: {
          name: form.fullName,
          contact: form.phone,
        },
        theme: { color: "#db2777" },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            const verifyRes = await fetch("/api/razorpay/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(response),
            });
            const verifyData = await verifyRes.json();
            if (!verifyRes.ok || !verifyData.verified) {
              throw new Error(verifyData.error || "Payment verification failed.");
            }
            await saveOrderToDb("ONLINE");
          } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Payment verification failed");
          } finally {
            setLoading(false);
          }
        },
      });
      razorpay.open();
      return;
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      if (paymentMethod === "COD") setLoading(false);
    }
  };

  if (orderNumber) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white border border-gray-200 rounded-xl p-8 max-w-md w-full text-center shadow-sm">
          <CheckCircle2 className="w-16 h-16 text-green-600 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900">Order Confirmed!</h1>
          <p className="text-sm text-gray-600 mt-2">
            Thank you for shopping with <span className="font-semibold text-pink-600">Klyra</span>.
          </p>
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 mt-5">
            <p className="text-xs text-gray-500">Order Number</p>
            <p className="text-lg font-bold text-gray-900">{orderNumber}</p>
          </div>
          <div className="flex flex-col gap-2 mt-6">
            <Link
              href={`/orders?order=${orderNumber}`}
              className="w-full bg-gray-900 hover:bg-gray-800 text-white font-semibold py-2.5 rounded-md text-sm"
            >
              Track Order
            </Link>
            <Link
              href="/"
              className="w-full bg-pink-600 hover:bg-pink-700 text-white font-semibold py-2.5 rounded-md text-sm"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-6 px-4">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/cart" className="text-gray-600 hover:text-pink-600">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">Checkout</h1>
        </div>

        {items.length === 0 ? (
          <div className="bg-white border rounded-lg p-10 text-center">
            <p className="text-gray-600 mb-4">Your cart is empty.</p>
            <Link
              href="/"
              className="bg-pink-600 text-white px-5 py-2.5 rounded-md text-sm font-semibold"
            >
              Shop Now
            </Link>
          </div>
        ) : (
          <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
        {savedAddresses.length > 0 && (
          <div className="mb-4">
            <p className="text-xs font-bold text-gray-700 mb-2">Select a Saved Address:</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {savedAddresses.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() =>
                    setForm((prev: any) => ({
                      ...prev,
                      fullName: a.fullName,
                      phone: a.phone,
                      line1: a.line1,
                      landmark: a.landmark || "",
                      city: a.city,
                      state: a.state,
                      pincode: a.pincode,
                    }))
                  }
                  className="text-left border rounded-lg p-2.5 text-xs bg-pink-50/40 hover:bg-pink-50 hover:border-pink-500 transition"
                >
                  <p className="font-bold text-gray-900">{a.fullName} • {a.phone}</p>
                  <p className="text-gray-600 truncate">
                    {a.line1}, {a.city}, {a.state} - <strong>{a.pincode}</strong>
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}
<div className="lg:col-span-8 space-y-5">
              {/* Address Form */}
              <div className="bg-white border border-gray-200 rounded-lg p-5">
                <h2 className="text-base font-bold text-gray-900 flex items-center gap-2 mb-4">
                  <MapPin className="w-4 h-4 text-pink-600" />
                  Delivery Address
                </h2>
              {savedAddresses.length > 0 && (
                <div className="mb-4 pb-3 border-b border-gray-100">
                  <p className="text-xs font-bold text-gray-700 mb-2">Select a Saved Address:</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {savedAddresses.map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() =>
                          setForm((prev: any) => ({
                            ...prev,
                            fullName: a.fullName,
                            phone: a.phone,
                            line1: a.line1,
                            landmark: a.landmark || "",
                            city: a.city,
                            state: a.state,
                            pincode: a.pincode,
                          }))
                        }
                        className="text-left border rounded-lg p-2.5 text-xs bg-pink-50/40 hover:bg-pink-50 hover:border-pink-500 transition"
                      >
                        <p className="font-bold text-gray-900">{a.fullName} • {a.phone}</p>
                        <p className="text-gray-600 truncate">
                          {a.line1}, {a.city}, {a.state} - <strong>{a.pincode}</strong>
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <input
                    required
                    placeholder="Full Name *"
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    className="border border-gray-300 rounded-md px-3 py-2.5 outline-none focus:border-pink-600"
                  />
                  <input
                    required
                    maxLength={10}
                    placeholder="10-digit Mobile Number *"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, "") })}
                    className="border border-gray-300 rounded-md px-3 py-2.5 outline-none focus:border-pink-600"
                  />
                  <input
                    required
                    maxLength={6}
                    placeholder="Pincode *"
                    value={form.pincode}
                    onChange={(e) => setForm({ ...form, pincode: e.target.value.replace(/\D/g, "") })}
                    className="border border-gray-300 rounded-md px-3 py-2.5 outline-none focus:border-pink-600"
                  />
                  <input
                    required
                    placeholder="City *"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="border border-gray-300 rounded-md px-3 py-2.5 outline-none focus:border-pink-600"
                  />
                  <input
                    required
                    placeholder="State *"
                    value={form.state}
                    onChange={(e) => setForm({ ...form, state: e.target.value })}
                    className="border border-gray-300 rounded-md px-3 py-2.5 outline-none focus:border-pink-600"
                  />
                  <input
                    placeholder="Landmark (Optional)"
                    value={form.landmark}
                    onChange={(e) => setForm({ ...form, landmark: e.target.value })}
                    className="border border-gray-300 rounded-md px-3 py-2.5 outline-none focus:border-pink-600"
                  />
                  <textarea
                    required
                    rows={2}
                    placeholder="Full Address (House No., Street, Area) *"
                    value={form.line1}
                    onChange={(e) => setForm({ ...form, line1: e.target.value })}
                    className="sm:col-span-2 border border-gray-300 rounded-md px-3 py-2.5 outline-none focus:border-pink-600"
                  />
                </div>
              </div>

              {/* Coupon Box */}
              <div className="bg-white border border-gray-200 rounded-lg p-5">
                <h2 className="text-base font-bold text-gray-900 flex items-center gap-2 mb-3">
                  <Tag className="w-4 h-4 text-pink-600" />
                  Apply Coupon
                </h2>
                <div className="flex gap-2">
                  <input
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Enter coupon code (e.g. BYE2026)"
                    className="flex-1 border border-gray-300 rounded-md px-3 py-2 text-sm uppercase outline-none focus:border-pink-600"
                  />
                  <button
                    type="button"
                    onClick={handleApplyCoupon}
                    className="bg-gray-900 hover:bg-gray-800 text-white text-sm font-semibold px-5 py-2 rounded-md"
                  >
                    Apply
                  </button>
                </div>
                {couponMsg && (
                  <p className={`text-xs mt-2 font-medium ${appliedCoupon ? "text-green-700" : "text-red-600"}`}>
                    {couponMsg}
                  </p>
                )}
              </div>

              {/* Payment Method */}
              <div className="bg-white border border-gray-200 rounded-lg p-5">
                <h2 className="text-base font-bold text-gray-900 flex items-center gap-2 mb-4">
                  <ShieldCheck className="w-4 h-4 text-pink-600" />
                  Payment Method
                </h2>
                <div className="space-y-2.5 text-sm">
                  <label className="flex items-center gap-3 border rounded-md p-3 cursor-pointer">
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === "COD"}
                      onChange={() => setPaymentMethod("COD")}
                      className="accent-pink-600"
                    />
                    <Truck className="w-4 h-4 text-gray-600" />
                    <span className="font-medium">Cash on Delivery (COD)</span>
                  </label>
                  <label className="flex items-center gap-3 border rounded-md p-3 cursor-pointer">
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === "ONLINE"}
                      onChange={() => setPaymentMethod("ONLINE")}
                      className="accent-pink-600"
                    />
                    <ShieldCheck className="w-4 h-4 text-gray-600" />
                    <span className="font-medium">UPI / Card / Netbanking (Razorpay)</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-4">
              <div className="bg-white border border-gray-200 rounded-lg p-5 sticky top-4">
                <h2 className="text-sm font-bold text-gray-500 uppercase border-b pb-3 mb-3">
                  Order Summary ({totalItems} items)
                </h2>
                <div className="space-y-2 text-sm max-h-48 overflow-y-auto mb-3 border-b pb-3">
                  {items.map((item) => (
                    <div key={item.id} className="flex justify-between gap-2">
                      <span className="text-gray-700 line-clamp-1">
                        {item.title} × {item.quantity}
                      </span>
                      <span className="font-medium">₹{item.price * item.quantity}</span>
                    </div>
                  ))}
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">MRP Total</span>
                    <span>₹{totalMrp}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Product Discount</span>
                    <span className="text-green-700 font-medium">-₹{mrpDiscount}</span>
                  </div>
                  {couponDiscount > 0 && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Coupon ({appliedCoupon?.code})</span>
                      <span className="text-green-700 font-medium">-₹{couponDiscount}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-gray-600">Delivery</span>
                    <span className="text-green-700 font-medium">FREE</span>
                  </div>
                  <div className="flex justify-between border-t pt-3 text-base font-bold">
                    <span>Total Payable</span>
                    <span>₹{finalPayable}</span>
                  </div>
                </div>

                {error && <p className="text-xs text-red-600 mt-3">{error}</p>}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-5 bg-pink-600 hover:bg-pink-700 disabled:opacity-60 text-white font-semibold py-3 rounded-md shadow text-sm"
                >
                  {loading
                    ? "PROCESSING..."
                    : paymentMethod === "ONLINE"
                    ? `PAY ₹${finalPayable} NOW`
                    : "PLACE ORDER"}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}