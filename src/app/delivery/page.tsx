"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  LogOut,
  MapPin,
  Phone,
  Truck,
} from "lucide-react";

type Order = {
  id: string;
  orderNumber: string;
  totalAmount: number;
  paymentMethod: string;
  status: string;
  createdAt: string;
  user: { name: string; phone: string | null };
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
    product: { title: string };
  }[];
};

export default function DeliveryDashboardPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/delivery/orders");
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      const data = await res.json();
      if (Array.isArray(data)) setOrders(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const updateStatus = async (orderId: string, status: "OUT_FOR_DELIVERY" | "DELIVERED") => {
    const res = await fetch("/api/delivery/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId, status }),
    });
    if (res.ok) {
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
      setToast(`Order marked as ${status.replaceAll("_", " ")}`);
      setTimeout(() => setToast(null), 2500);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  };

  const deliveredCount = orders.filter((o) => o.status === "DELIVERED").length;
  const pendingCount = orders.filter(
    (o) => o.status !== "DELIVERED" && o.status !== "CANCELLED"
  ).length;
  const codTotal = orders
    .filter((o) => o.paymentMethod === "COD" && o.status === "DELIVERED")
    .reduce((sum, o) => sum + o.totalAmount, 0);

  return (
    <div className="min-h-screen bg-gray-50 py-6 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Link href="/" className="text-gray-600 hover:text-pink-600">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                <Truck className="w-6 h-6 text-green-600" />
                Delivery <span className="text-green-600">Panel</span>
              </h1>
              <p className="text-xs text-gray-500">Manage pickups, routes & COD deliveries</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {toast && (
              <span className="bg-green-100 text-green-800 text-xs font-semibold px-3 py-1.5 rounded-full">
                {toast}
              </span>
            )}
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 hover:text-red-600 border bg-white px-3 py-1.5 rounded-md"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-white border rounded-lg p-4">
            <p className="text-xs text-gray-500 uppercase font-semibold">Pending</p>
            <p className="text-2xl font-bold text-amber-600 mt-1">{pendingCount}</p>
          </div>
          <div className="bg-white border rounded-lg p-4">
            <p className="text-xs text-gray-500 uppercase font-semibold">Delivered</p>
            <p className="text-2xl font-bold text-green-700 mt-1">{deliveredCount}</p>
          </div>
          <div className="bg-white border rounded-lg p-4">
            <p className="text-xs text-gray-500 uppercase font-semibold">COD Collected</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">₹{codTotal}</p>
          </div>
        </div>

        {loading ? (
          <div className="bg-white border rounded-lg p-10 text-center text-gray-500">
            Loading assigned orders...
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-white border rounded-lg p-10 text-center text-gray-500">
            No orders available for delivery right now.
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order.id} className="bg-white border rounded-lg p-5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3 mb-3">
                  <div>
                    <p className="font-bold text-gray-900 text-base">{order.orderNumber}</p>
                    <p className="text-xs text-gray-500">
                      {order.paymentMethod} • ₹{order.totalAmount} •{" "}
                      {new Date(order.createdAt).toLocaleDateString("en-IN")}
                    </p>
                  </div>
                  <span
                    className={`text-xs font-bold px-3 py-1 rounded-full ${
                      order.status === "DELIVERED"
                        ? "bg-green-100 text-green-800"
                        : order.status === "OUT_FOR_DELIVERY"
                        ? "bg-blue-100 text-blue-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {order.status.replaceAll("_", " ")}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm mb-4">
                  <div className="space-y-1">
                    <p className="font-semibold text-gray-900 flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-pink-600" />
                      {order.address.fullName}
                    </p>
                    <p className="text-xs text-gray-600 pl-5">
                      {order.address.line1}, {order.address.city}, {order.address.state} -{" "}
                      {order.address.pincode}
                    </p>
                    <p className="text-xs text-gray-700 pl-5 flex items-center gap-1">
                      <Phone className="w-3 h-3 text-gray-500" />
                      {order.address.phone}
                    </p>
                  </div>
                  <div className="text-xs text-gray-700 space-y-1">
                    <p className="font-semibold text-gray-900 mb-1">Items ({order.items.length}):</p>
                    {order.items.map((item) => (
                      <p key={item.id}>
                        • {item.product.title} × {item.quantity}
                      </p>
                    ))}
                  </div>
                </div>

                {order.status !== "DELIVERED" && order.status !== "CANCELLED" && (
                  <div className="flex flex-wrap gap-2 pt-3 border-t">
                    {order.status !== "OUT_FOR_DELIVERY" && (
                      <button
                        onClick={() => updateStatus(order.id, "OUT_FOR_DELIVERY")}
                        className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-4 py-2 rounded-md inline-flex items-center gap-1.5"
                      >
                        <Truck className="w-3.5 h-3.5" />
                        Start Delivery
                      </button>
                    )}
                    <button
                      onClick={() => updateStatus(order.id, "DELIVERED")}
                      className="bg-green-600 hover:bg-green-700 text-white text-xs font-semibold px-4 py-2 rounded-md inline-flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Mark Delivered
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}