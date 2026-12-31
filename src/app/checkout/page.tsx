"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, MapPin, Tag, ShieldCheck, Truck, CreditCard } from "lucide-react";
import { useCart } from "@/components/CartContext";

type SavedAddress = {
  id: string;
  fullName: string;
  phone: string;
  line1: string;
  landmark?: string | null;
  city: string;
  state: string;
  pincode: string;
};

export default function CheckoutPage() {
  const router = useRouter();
  const { items, clearCart } = useCart();
  const subtotal = items.reduce((sum, item: any) => sum + (item.sellingPrice || item.price || 0) * item.quantity, 0);

  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);
  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    pincode: "",
    city: "",
    state: "",
    landmark: "",
    line1: "",
  });

  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number } | null>(null);
  const [couponMsg, setCouponMsg] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"COD" | "ONLINE">("COD");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data?.user) {
          router.replace("/login?next=/checkout");
        }
      })
      .catch(() => {
        router.replace("/login?next=/checkout");
      });
  }, [router]);
  useEffect(() => {
    fetch("/api/account")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.addresses?.length) {
          setSavedAddresses(data.addresses);
        }
      })
      .catch(() => {});
  }, []);

  const mrpTotal = items.reduce(
    (sum, item: any) => sum + (item.mrp || item.sellingPrice || item.price || 0) * item.quantity,
    0
  );
  const productDiscount = Math.max(0, mrpTotal - subtotal);
  const couponDiscount = appliedCoupon?.discount || 0;
  const totalPayable = Math.max(0, subtotal - couponDiscount);

  const handleApplyCoupon = async () => {
    setCouponMsg("");
    const code = couponCode.trim().toUpperCase();
    if (!code) return;

    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, subtotal }),
      });
      const data = await res.json();
      if (!res.ok || !data.valid) {
        setAppliedCoupon(null);
        setCouponMsg(data.error || "Invalid or expired coupon code.");
      } else {
        setAppliedCoupon({ code, discount: data.discount || 0 });
        setCouponMsg(`✓ Coupon ${code} applied! You saved ₹${data.discount || 0}`);
      }
    } catch {
      setCouponMsg("Could not verify coupon right now.");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (items.length === 0) {
      setError("Aapka cart khaali hai.");
      return;
    }
    if (!form.fullName || !form.phone || !form.pincode || !form.city || !form.state || !form.line1) {
      setError("Please saari required delivery address details bharein.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: form,
          items: items.map((it: any) => ({
            productId: it.productId || it.id,
            variantId: it.variantId || null,
            quantity: it.quantity,
          })),
          paymentMethod,
          couponCode: appliedCoupon?.code || "",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Order place nahi ho saka.");
        setSubmitting(false);
        return;
      }

      if (data.orderNumber) {
        try {
          localStorage.setItem("last_order_number", data.orderNumber);
        } catch {}
      }
      clearCart();
      router.push(`/orders?order=${encodeURIComponent(data.orderNumber || "")}`);
    } catch {
      setError("Network error. Please dobara try karein.");
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 py-6 sm:py-10 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center gap-2 mb-6">
          <Link href="/cart" className="text-gray-600 hover:text-pink-600 flex items-center gap-1 text-sm font-medium">
            <ArrowLeft className="w-4 h-4" />
            <span className="sr-only">Back to cart</span>
          </Link>
          <h1 className="text-2xl font-extrabold text-gray-900">Checkout</h1>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT COLUMN: Address, Coupon, Payment */}
          <div className="lg:col-span-8 space-y-5">
            {/* Delivery Address Card */}
            <section className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
              <h2 className="font-bold text-gray-900 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-pink-600" />
                Delivery Address
              </h2>

              {savedAddresses.length > 0 && (
                <div className="pb-3 border-b border-gray-100">
                  <p className="text-xs font-semibold text-gray-600 mb-2">
                    Select a Saved Address:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {savedAddresses.map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() =>
                          setForm({
                            fullName: a.fullName,
                            phone: a.phone,
                            pincode: a.pincode,
                            city: a.city,
                            state: a.state,
                            landmark: a.landmark || "",
                            line1: a.line1,
                          })
                        }
                        className="text-left border border-gray-200 rounded-lg p-3 text-xs bg-pink-50/40 hover:bg-pink-50 hover:border-pink-500 transition"
                      >
                        <p className="font-bold text-gray-900">
                          {a.fullName} • {a.phone}
                        </p>
                        <p className="text-gray-600 mt-0.5 line-clamp-2">
                          {a.line1}, {a.city}, {a.state} — <strong>{a.pincode}</strong>
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  required
                  placeholder="Full Name *"
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-pink-500"
                />
                <input
                  required
                  placeholder="10-digit Mobile Number *"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-pink-500"
                />
                <input
                  required
                  placeholder="Pincode *"
                  value={form.pincode}
                  onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-pink-500"
                />
                <input
                  required
                  placeholder="City *"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-pink-500"
                />
                <input
                  required
                  placeholder="State *"
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-pink-500"
                />
                <input
                  placeholder="Landmark (Optional)"
                  value={form.landmark}
                  onChange={(e) => setForm({ ...form, landmark: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-pink-500"
                />
              </div>

              <textarea
                required
                rows={2}
                placeholder="Full Address (House No., Street, Area) *"
                value={form.line1}
                onChange={(e) => setForm({ ...form, line1: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-pink-500"
              />
            </section>

            {/* Apply Coupon Card */}
            <section className="bg-white border border-gray-200 rounded-xl p-5 space-y-3">
              <h2 className="font-bold text-gray-900 flex items-center gap-2">
                <Tag className="w-4 h-4 text-pink-600" />
                Apply Coupon
              </h2>
              <div className="flex gap-2">
                <input
                  placeholder="Enter coupon code (e.g. BYE2026)"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  className="flex-1 border border-gray-300 rounded-lg px-3 py-2.5 text-sm uppercase focus:outline-none focus:border-pink-500"
                />
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  className="bg-gray-900 hover:bg-gray-800 text-white font-semibold px-5 py-2.5 rounded-lg text-sm transition"
                >
                  Apply
                </button>
              </div>
              {couponMsg && (
                <p className={`text-xs font-medium ${appliedCoupon ? "text-emerald-600" : "text-red-600"}`}>
                  {couponMsg}
                </p>
              )}
            </section>

            {/* Payment Method Card */}
            <section className="bg-white border border-gray-200 rounded-xl p-5 space-y-3">
              <h2 className="font-bold text-gray-900 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-pink-600" />
                Payment Method
              </h2>
              <div className="space-y-2.5">
                <label
                  className={`flex items-center gap-3 border rounded-lg p-3.5 cursor-pointer text-sm transition ${
                    paymentMethod === "COD" ? "border-pink-600 bg-pink-50/40" : "border-gray-200"
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === "COD"}
                    onChange={() => setPaymentMethod("COD")}
                    className="accent-pink-600"
                  />
                  <Truck className="w-4 h-4 text-gray-700" />
                  <span className="font-semibold text-gray-900">Cash on Delivery (COD)</span>
                </label>

                <label
                  className={`flex items-center gap-3 border rounded-lg p-3.5 cursor-pointer text-sm transition ${
                    paymentMethod === "ONLINE" ? "border-pink-600 bg-pink-50/40" : "border-gray-200"
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === "ONLINE"}
                    onChange={() => setPaymentMethod("ONLINE")}
                    className="accent-pink-600"
                  />
                  <CreditCard className="w-4 h-4 text-gray-700" />
                  <span className="font-semibold text-gray-900">UPI / Card / Netbanking</span>
                </label>
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN: Order Summary (Sticky on Desktop) */}
          <aside className="lg:col-span-4 bg-white border border-gray-200 rounded-xl p-5 space-y-4 lg:sticky lg:top-6">
            <h2 className="text-xs font-extrabold uppercase tracking-wide text-gray-700 border-b pb-3">
              Order Summary ({items.length} {items.length === 1 ? "item" : "items"})
            </h2>

            <div className="space-y-2 max-h-48 overflow-y-auto pr-1 text-xs">
              {items.map((item: any, idx: number) => (
                <div key={item.id || idx} className="flex justify-between gap-2 text-gray-700">
                  <span className="truncate">
                    {item.title} × {item.quantity}
                  </span>
                  <span className="font-semibold shrink-0">
                    ₹{(item.sellingPrice || item.price || 0) * item.quantity}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t pt-3 space-y-2 text-xs text-gray-600">
              <div className="flex justify-between">
                <span>MRP Total</span>
                <span>₹{mrpTotal}</span>
              </div>
              {productDiscount > 0 && (
                <div className="flex justify-between text-emerald-600 font-medium">
                  <span>Product Discount</span>
                  <span>-₹{productDiscount}</span>
                </div>
              )}
              {couponDiscount > 0 && (
                <div className="flex justify-between text-emerald-600 font-medium">
                  <span>Coupon ({appliedCoupon?.code})</span>
                  <span>-₹{couponDiscount}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Delivery</span>
                <span className="text-emerald-600 font-bold">FREE</span>
              </div>
            </div>

            <div className="border-t pt-3 flex justify-between text-base font-extrabold text-gray-900">
              <span>Total Payable</span>
              <span>₹{totalPayable}</span>
            </div>

            {error && <p className="text-xs text-red-600 font-medium">{error}</p>}

            <button
              type="submit"
              disabled={submitting || items.length === 0}
              className="w-full bg-pink-600 hover:bg-pink-700 disabled:bg-gray-300 text-white font-bold py-3 rounded-lg text-sm transition"
            >
              {submitting ? "PLACING ORDER..." : "PLACE ORDER"}
            </button>
          </aside>
        </form>
      </div>
    </main>
  );
}