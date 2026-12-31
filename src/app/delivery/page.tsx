"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, LogOut, MapPin, Phone, Truck } from "lucide-react";

type DeliveryOrder = {
  id: string;
  orderNumber: string;
  totalAmount: number;
  paymentMethod: string;
  status: string;
  createdAt: string;
  user: { name: string; phone: string | null };
  address: { fullName: string; phone: string; line1: string; city: string; state: string; pincode: string };
  items: { id: string; quantity: number; product: { title: string } }[];
};

const DELIVERY_STATUSES = ["ORDERED", "PACKED", "SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED"];

export default function DeliveryPanelPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<DeliveryOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/delivery/orders")
      .then((res) => {
        if (res.status === 401) {
          router.push("/login");
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (Array.isArray(data)) setOrders(data);
      })
      .finally(() => setLoading(false));
  }, [router]);

  const updateStatus = async (orderId: string, status: string) => {
    const res = await fetch("/api/delivery/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId, status }),
    });
    if (res.ok) {
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
      setToast("Delivery status updated!");
      setTimeout(() => setToast(null), 2000);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  };

  return (
    <div className="min-h-screen bg-gray-50 py-6 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Link href="/" className="text-gray-600 hover:text-pink-600">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <Truck className="w-6 h-6 text-pink-600" />
              Klyra <span className="text-pink-600">Delivery Panel</span>
            </h1>
          </div>
          <div className="flex items-center gap-2">
            {toast && <span className="text-xs bg-green-100 text-green-800 px-3 py-1 rounded-full font-semibold">{toast}</span>}
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 hover:text-red-600 border bg-white px-3 py-1.5 rounded-md"
            >
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
          </div>
        </div>

        {loading ? (
          <div className="bg-white border rounded-lg p-10 text-center text-sm text-gray-500">Loading deliveries...</div>
        ) : orders.length === 0 ? (
          <div className="bg-white border rounded-lg p-10 text-center text-sm text-gray-500">Abhi koi active delivery nahi hai.</div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order.id} className="bg-white border rounded-lg p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-2">
                  <div>
                    <p className="font-bold text-gray-900">#{order.orderNumber}</p>
                    <p className="text-xs text-gray-500">{order.paymentMethod} • ₹{order.totalAmount}</p>
                  </div>
                  <select
                    value={order.status}
                    onChange={(e) => updateStatus(order.id, e.target.value)}
                    className="border rounded-md px-3 py-1.5 text-xs font-semibold bg-gray-50"
                  >
                    {DELIVERY_STATUSES.map((s) => (
                      <option key={s} value={s}>{s.replaceAll("_", " ")}</option>
                    ))}
                  </select>
                </div>

                <div className="text-xs text-gray-700 space-y-1">
                  <p className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-pink-600" />
                    <strong>{order.address.fullName}</strong> — {order.address.line1}, {order.address.city}, {order.address.state} - {order.address.pincode}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-green-600" />
                    <a href={`tel:${order.address.phone}`} className="text-blue-600 hover:underline font-semibold">
                      {order.address.phone}
                    </a>
                  </p>
                </div>

                <div className="text-xs text-gray-600 bg-gray-50 rounded p-2">
                  {order.items.map((it) => (
                    <div key={it.id}>• {it.product.title} × {it.quantity}</div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}