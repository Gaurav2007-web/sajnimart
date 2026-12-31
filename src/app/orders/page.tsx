"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Package, Search, Truck, XCircle, FileText, RotateCcw } from "lucide-react";

type TrackedOrder = {
  id: string;
  orderNumber: string;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  status: string;
  createdAt: string;
  address: {
    fullName: string;
    phone: string;
    line1: string;
    city: string;
    state: string;
    pincode: string;
  };
  items: {
    id: string;
    quantity: number;
    price: number;
    variant: string | null;
    product: {
      title: string;
      slug: string;
      images: string[];
    };
  }[];
};

const STEPS = ["ORDERED", "PACKED", "SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED"];

const statusBadgeColor = (status: string) => {
  switch (status) {
    case "DELIVERED":
      return "bg-green-100 text-green-800";
    case "CANCELLED":
    case "RETURNED":
      return "bg-red-100 text-red-800";
    case "SHIPPED":
    case "OUT_FOR_DELIVERY":
      return "bg-blue-100 text-blue-800";
    default:
      return "bg-amber-100 text-amber-800";
  }
};

export default function CustomerOrdersPage() {
  const [query, setQuery] = useState("");
  const [orders, setOrders] = useState<TrackedOrder[]>([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchOrders = async (searchText: string) => {
    if (!searchText.trim()) return;
    setLoading(true);
    setError(null);
    setSearched(true);

    try {
      const res = await fetch(`/api/orders/track?q=${encodeURIComponent(searchText.trim())}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not fetch orders");
      setOrders(Array.isArray(data) ? data : []);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data?.user) {
          try { localStorage.removeItem("last_order_number"); } catch {}
          window.location.href = "/login?next=/orders";
        }
      })
      .catch(() => {
        window.location.href = "/login?next=/orders";
      });
  }, []);
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const urlOrder = params.get("order");
      const savedPhone = localStorage.getItem("klyra_last_phone");
      const autoQuery = urlOrder || savedPhone;
      if (autoQuery) {
        setQuery(autoQuery);
        fetchOrders(autoQuery);
      }
    } catch {}
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    fetchOrders(query);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-6 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/" className="text-gray-600 hover:text-pink-600">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">Klyra — My Orders & Tracking</h1>
        </div>

        {/* Search Box */}
        <form onSubmit={handleSearch} className="bg-white border border-gray-200 rounded-lg p-5 mb-6">
          <label className="block text-sm font-semibold text-gray-800 mb-2">
            Apne order track karne ke liye 10-digit Mobile Number ya Order Number daalein
          </label>
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="flex-1 flex items-center border border-gray-300 rounded-md px-3 py-2.5 bg-gray-50">
              <Search className="w-4 h-4 text-gray-500 mr-2" />
              <input
                required
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="e.g. 9876543210 ya KL-123456 / SM-123456"
                className="bg-transparent text-sm w-full outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="bg-pink-600 hover:bg-pink-700 disabled:opacity-60 text-white font-semibold px-6 py-2.5 rounded-md text-sm"
            >
              {loading ? "Searching..." : "Track Order"}
            </button>
          </div>
          {error && <p className="text-xs text-red-600 mt-2">{error}</p>}
        </form>

        {/* Results */}
        {loading ? (
          <div className="bg-white border border-gray-200 rounded-lg p-10 text-center text-sm text-gray-500">
            Orders load ho rahe hain...
          </div>
        ) : searched && orders.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-lg p-10 text-center">
            <Package className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="font-semibold text-gray-800">Koi order nahi mila</p>
            <p className="text-xs text-gray-500 mt-1">
              Sahi mobile number ya order ID check karke dobara try karein.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {orders.map((order) => {
              const currentIdx = STEPS.indexOf(order.status);
              const isCancelled = order.status === "CANCELLED";
              const isDelivered = order.status === "DELIVERED";
              const waReturnUrl = `https://wa.me/917738353426?text=${encodeURIComponent(
                `Hi Klyra, I want to request a 5-day replacement for Order #${order.orderNumber} (₹${order.totalAmount}).`
              )}`;

              return (
                <div key={order.id} className="bg-white border border-gray-200 rounded-lg p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3 mb-4">
                    <div>
                      <p className="text-base font-bold text-gray-900">
                        Order #{order.orderNumber}
                      </p>
                      <p className="text-xs text-gray-500">
                        Placed on {new Date(order.createdAt).toLocaleDateString("en-IN")} • {order.paymentMethod}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${statusBadgeColor(order.status)}`}>
                        {order.status.replaceAll("_", " ")}
                      </span>
                      <span className="font-bold text-gray-900">₹{order.totalAmount}</span>
                    </div>
                  </div>

                  {/* Progress Tracker */}
                  {isCancelled ? (
                    <div className="flex items-center gap-2 text-sm text-red-700 bg-red-50 border border-red-100 rounded-md p-3 mb-4">
                      <XCircle className="w-4 h-4" />
                      <span>This order was cancelled.</span>
                    </div>
                  ) : (
                    <div className="grid grid-cols-5 gap-2 mb-5">
                      {STEPS.map((step, idx) => {
                        const done = currentIdx >= idx;
                        return (
                          <div key={step} className="text-center">
                            <div
                              className={`h-1.5 rounded-full mb-1.5 ${
                                done ? "bg-green-600" : "bg-gray-200"
                              }`}
                            />
                            <p
                              className={`text-[10px] sm:text-xs font-semibold ${
                                done ? "text-green-700" : "text-gray-400"
                              }`}
                            >
                              {step.replaceAll("_", " ")}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Items */}
                  <div className="space-y-3 mb-4">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex items-center gap-3">
                        <Link href={`/product/${item.product.slug}`} className="flex-shrink-0">
                          <img
                            src={item.product.images[0] || "https://via.placeholder.com/80"}
                            alt={item.product.title}
                            className="w-14 h-16 object-cover rounded border"
                          />
                        </Link>
                        <div className="flex-1 min-w-0">
                          <Link
                            href={`/product/${item.product.slug}`}
                            className="text-sm font-semibold text-gray-900 hover:text-pink-600 line-clamp-1"
                          >
                            {item.product.title}
                          </Link>
                          <p className="text-xs text-gray-500">
                            {item.variant ? `${item.variant} • ` : ""}Qty: {item.quantity}
                          </p>
                        </div>
                        <p className="text-sm font-bold text-gray-900">
                          ₹{item.price * item.quantity}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Delivery Address & Actions */}
                  <div className="bg-gray-50 rounded-md p-3 text-xs text-gray-600 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-start gap-2">
                      <Truck className="w-4 h-4 text-pink-600 mt-0.5 flex-shrink-0" />
                      <div>
                        <span className="font-semibold text-gray-800">Delivery Address:</span>{" "}
                        {order.address.fullName}, {order.address.line1}, {order.address.city},{" "}
                        {order.address.state} - {order.address.pincode}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Link
                        href={`/orders/invoice/${order.orderNumber}`}
                        className="inline-flex items-center gap-1 bg-white border border-gray-300 hover:border-pink-600 text-gray-800 font-semibold px-3 py-1.5 rounded-md"
                      >
                        <FileText className="w-3.5 h-3.5 text-pink-600" />
                        Invoice
                      </Link>
                      {isDelivered && (
                        <a
                          href={waReturnUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 bg-pink-600 hover:bg-pink-700 text-white font-semibold px-3 py-1.5 rounded-md"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          Request 5-Day Replacement
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}