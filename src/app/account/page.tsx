"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, FileText, LogOut, Package, RotateCcw, User } from "lucide-react";

type UserProfile = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: string;
  orders: {
    id: string;
    orderNumber: string;
    totalAmount: number;
    status: string;
    createdAt: string;
    items: {
      id: string;
      quantity: number;
      price: number;
      product: { title: string; slug: string; images: string[] };
    }[];
  }[];
};

export default function AccountPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => {
        if (!res.ok) {
          router.push("/login");
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (data?.user) setUser(data.user);
      })
      .finally(() => setLoading(false));
  }, [router]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-sm text-gray-500">Loading account...</div>;
  }
  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-50 py-6 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Link href="/" className="text-gray-600 hover:text-pink-600">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <h1 className="text-2xl font-bold text-gray-900">My Account</h1>
          </div>
          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 hover:text-red-600 border bg-white px-3 py-1.5 rounded-md"
          >
            <LogOut className="w-3.5 h-3.5" /> Logout
          </button>
        </div>

        <div className="bg-white border rounded-lg p-5 mb-6 flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-pink-100 text-pink-600 flex items-center justify-center">
              <User className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-gray-900">{user.name}</p>
              <p className="text-xs text-gray-500">{user.email} {user.phone ? `• ${user.phone}` : ""}</p>
            </div>
          </div>
          {user.role === "DELIVERY" && (
            <Link href="/delivery" className="bg-pink-600 text-white text-xs font-semibold px-4 py-2 rounded-md">
              Open Delivery Panel
            </Link>
          )}
        </div>

        <h2 className="font-bold text-gray-900 flex items-center gap-2 mb-3">
          <Package className="w-4 h-4 text-pink-600" /> My Orders ({user.orders.length})
        </h2>

        {user.orders.length === 0 ? (
          <div className="bg-white border rounded-lg p-8 text-center text-sm text-gray-500">
            Abhi tak koi order nahi hai.{" "}
            <Link href="/" className="text-pink-600 font-semibold hover:underline">Shopping shuru karein</Link>
          </div>
        ) : (
          <div className="space-y-4">
            {user.orders.map((order) => {
              const waReturnUrl = `https://wa.me/917738353426?text=${encodeURIComponent(
                `Hi Klyra, I want a 5-day replacement for Order #${order.orderNumber} (₹${order.totalAmount}).`
              )}`;
              return (
                <div key={order.id} className="bg-white border rounded-lg p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-2 mb-3">
                    <div>
                      <p className="font-bold text-sm">Order #{order.orderNumber}</p>
                      <p className="text-xs text-gray-500">
                        {new Date(order.createdAt).toLocaleDateString("en-IN")}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-pink-50 text-pink-700">
                        {order.status.replaceAll("_", " ")}
                      </span>
                      <span className="font-bold text-sm">₹{order.totalAmount}</span>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/orders?order=${order.orderNumber}`}
                      className="text-xs font-semibold border px-3 py-1.5 rounded-md hover:border-pink-600"
                    >
                      Track Live
                    </Link>
                    <Link
                      href={`/orders/invoice/${order.orderNumber}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold border px-3 py-1.5 rounded-md hover:border-pink-600"
                    >
                      <FileText className="w-3.5 h-3.5 text-pink-600" /> Invoice
                    </Link>
                    {order.status === "DELIVERED" && (
                      <a
                        href={waReturnUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold bg-pink-600 text-white px-3 py-1.5 rounded-md"
                      >
                        <RotateCcw className="w-3.5 h-3.5" /> 5-Day Replace
                      </a>
                    )}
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