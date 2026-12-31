"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  FileText,
  LogOut,
  Mail,
  MapPin,
  Package,
  Phone,
  Plus,
  RotateCcw,
  Trash2,
  User,
} from "lucide-react";

type Address = {
  id: string;
  fullName: string;
  phone: string;
  line1: string;
  landmark?: string | null;
  city: string;
  state: string;
  pincode: string;
};

type UserProfile = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: string;
  addresses: Address[];
  orders: {
    id: string;
    orderNumber: string;
    totalAmount: number;
    paymentMethod: string;
    status: string;
    createdAt: string;
    address: Address;
    items: {
      id: string;
      quantity: number;
      price: number;
      variant?: string | null;
      product: { title: string; slug: string; images: string[] };
    }[];
  }[];
};

export default function AccountPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);

  // Profile edit state
  const [editPhone, setEditPhone] = useState("");
  const [editName, setEditName] = useState("");
  const [editingProfile, setEditingProfile] = useState(false);

  // Add address state
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [addrForm, setAddrForm] = useState({
    fullName: "",
    phone: "",
    line1: "",
    landmark: "",
    city: "",
    state: "",
    pincode: "",
  });

  const showToast = (text: string) => {
    setMsg(text);
    setTimeout(() => setMsg(null), 2500);
  };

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
        if (data?.user) {
          setUser(data.user);
          setEditName(data.user.name || "");
          setEditPhone(data.user.phone || "");
          setAddrForm((prev) => ({
            ...prev,
            fullName: data.user.name || "",
            phone: data.user.phone || "",
          }));
        }
      })
      .finally(() => setLoading(false));
  }, [router]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/account/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: editName, phone: editPhone }),
    });
    const data = await res.json();
    if (res.ok && data.user) {
      setUser((prev) => (prev ? { ...prev, ...data.user } : prev));
      setEditingProfile(false);
      showToast("Profile updated!");
    } else {
      alert(data.error || "Could not update profile.");
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/account/address", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(addrForm),
    });
    const data = await res.json();
    if (res.ok && data.address) {
      setUser((prev) =>
        prev ? { ...prev, addresses: [data.address, ...prev.addresses] } : prev
      );
      setAddrForm({
        fullName: user?.name || "",
        phone: user?.phone || "",
        line1: "",
        landmark: "",
        city: "",
        state: "",
        pincode: "",
      });
      setShowAddrForm(false);
      showToast("Address saved!");
    } else {
      alert(data.error || "Could not save address.");
    }
  };

  const handleDeleteAddress = async (id: string) => {
    const res = await fetch(`/api/account/address?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setUser((prev) =>
        prev ? { ...prev, addresses: prev.addresses.filter((a) => a.id !== id) } : prev
      );
      showToast("Address removed.");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-gray-500">
        Loading account...
      </div>
    );
  }
  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-50 py-6 px-4">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="text-gray-600 hover:text-pink-600">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <h1 className="text-2xl font-bold text-gray-900">My Account</h1>
          </div>
          <div className="flex items-center gap-2">
            {msg && (
              <span className="text-xs bg-green-100 text-green-800 px-3 py-1 rounded-full font-semibold">
                {msg}
              </span>
            )}
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 hover:text-red-600 border bg-white px-3 py-1.5 rounded-md"
            >
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
          </div>
        </div>

        {/* Profile Details Card */}
        <div className="bg-white border rounded-xl p-5">
          <div className="flex items-start justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-pink-100 text-pink-600 flex items-center justify-center font-bold">
                <User className="w-6 h-6" />
              </div>
              <div>
                <p className="font-bold text-gray-900 text-lg">{user.name}</p>
                <span className="text-[11px] font-bold uppercase tracking-wide bg-pink-50 text-pink-700 px-2 py-0.5 rounded">
                  {user.role}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {user.role === "DELIVERY" && (
                <Link
                  href="/delivery"
                  className="bg-pink-600 text-white text-xs font-semibold px-4 py-2 rounded-md"
                >
                  Open Delivery Panel
                </Link>
              )}
              <button
                onClick={() => setEditingProfile((v) => !v)}
                className="text-xs font-semibold border px-3 py-1.5 rounded-md hover:border-pink-600"
              >
                {editingProfile ? "Cancel" : "Edit Details"}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4 pt-4 border-t text-sm">
            <div className="flex items-center gap-2 text-gray-700">
              <Mail className="w-4 h-4 text-pink-600" />
              <span>
                <strong>Email:</strong> {user.email}
              </span>
            </div>
            <div className="flex items-center gap-2 text-gray-700">
              <Phone className="w-4 h-4 text-pink-600" />
              <span>
                <strong>Mobile:</strong>{" "}
                {user.phone ? user.phone : <span className="text-gray-400">Not added</span>}
              </span>
            </div>
          </div>

          {editingProfile && (
            <form onSubmit={handleSaveProfile} className="mt-4 pt-4 border-t grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                required
                placeholder="Full Name"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="border rounded-md px-3 py-2 text-sm"
              />
              <input
                placeholder="10-digit Mobile Number"
                value={editPhone}
                onChange={(e) => setEditPhone(e.target.value)}
                className="border rounded-md px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="bg-pink-600 hover:bg-pink-700 text-white font-semibold py-2 rounded-md text-sm"
              >
                Save Changes
              </button>
            </form>
          )}
        </div>

        {/* Saved Addresses Card */}
        <div className="bg-white border rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-gray-900 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-pink-600" /> Saved Addresses ({user.addresses.length})
            </h2>
            <button
              onClick={() => setShowAddrForm((v) => !v)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-pink-600 border border-pink-200 bg-pink-50 hover:bg-pink-100 px-3 py-1.5 rounded-md"
            >
              <Plus className="w-3.5 h-3.5" /> {showAddrForm ? "Close" : "Add Address"}
            </button>
          </div>

          {showAddrForm && (
            <form onSubmit={handleAddAddress} className="bg-gray-50 border rounded-lg p-4 mb-4 space-y-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input required placeholder="Full Name" value={addrForm.fullName} onChange={(e) => setAddrForm({ ...addrForm, fullName: e.target.value })} className="border rounded-md px-3 py-2 text-sm bg-white" />
                <input required placeholder="Mobile Number" value={addrForm.phone} onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })} className="border rounded-md px-3 py-2 text-sm bg-white" />
              </div>
              <input required placeholder="House No, Street, Village / Area" value={addrForm.line1} onChange={(e) => setAddrForm({ ...addrForm, line1: e.target.value })} className="w-full border rounded-md px-3 py-2 text-sm bg-white" />
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <input placeholder="Landmark (optional)" value={addrForm.landmark} onChange={(e) => setAddrForm({ ...addrForm, landmark: e.target.value })} className="border rounded-md px-3 py-2 text-sm bg-white" />
                <input required placeholder="City" value={addrForm.city} onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })} className="border rounded-md px-3 py-2 text-sm bg-white" />
                <input required placeholder="State" value={addrForm.state} onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })} className="border rounded-md px-3 py-2 text-sm bg-white" />
                <input required placeholder="Pincode" value={addrForm.pincode} onChange={(e) => setAddrForm({ ...addrForm, pincode: e.target.value })} className="border rounded-md px-3 py-2 text-sm bg-white" />
              </div>
              <button type="submit" className="bg-pink-600 hover:bg-pink-700 text-white font-semibold px-5 py-2 rounded-md text-xs">
                Save Address
              </button>
            </form>
          )}

          {user.addresses.length === 0 ? (
            <p className="text-xs text-gray-500">Abhi koi address save nahi hai. Upar "Add Address" par click karke apna poora pata aur pincode save karein.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {user.addresses.map((addr) => (
                <div key={addr.id} className="border rounded-lg p-3 bg-gray-50 flex items-start justify-between gap-2">
                  <div className="text-xs text-gray-700 space-y-0.5">
                    <p className="font-bold text-gray-900">{addr.fullName}</p>
                    <p>{addr.line1}{addr.landmark ? `, ${addr.landmark}` : ""}</p>
                    <p>{addr.city}, {addr.state} — <strong>{addr.pincode}</strong></p>
                    <p className="text-gray-600 pt-0.5">📞 {addr.phone}</p>
                  </div>
                  <button
                    onClick={() => handleDeleteAddress(addr.id)}
                    className="text-red-500 hover:text-red-700 p-1"
                    title="Delete address"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Orders Section */}
        <div>
          <h2 className="font-bold text-gray-900 flex items-center gap-2 mb-3">
            <Package className="w-4 h-4 text-pink-600" /> My Orders ({user.orders.length})
          </h2>

          {user.orders.length === 0 ? (
            <div className="bg-white border rounded-xl p-8 text-center text-sm text-gray-500">
              Abhi tak koi order nahi hai.{" "}
              <Link href="/" className="text-pink-600 font-semibold hover:underline">
                Shopping shuru karein
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {user.orders.map((order) => {
                const waReturnUrl = `https://wa.me/917738353426?text=${encodeURIComponent(
                  `Hi Klyra, I want a 5-day replacement for Order #${order.orderNumber} (₹${order.totalAmount}).`
                )}`;
                return (
                  <div key={order.id} className="bg-white border rounded-xl p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-2">
                      <div>
                        <p className="font-bold text-sm">Order #{order.orderNumber}</p>
                        <p className="text-xs text-gray-500">
                          {new Date(order.createdAt).toLocaleDateString("en-IN")} • {order.paymentMethod}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-pink-50 text-pink-700">
                          {order.status.replaceAll("_", " ")}
                        </span>
                        <span className="font-bold text-sm">₹{order.totalAmount}</span>
                      </div>
                    </div>

                    {/* Items */}
                    <div className="space-y-2">
                      {order.items.map((it) => (
                        <div key={it.id} className="flex items-center gap-3 text-xs">
                          <img
                            src={it.product.images[0] || "https://via.placeholder.com/60"}
                            alt={it.product.title}
                            className="w-10 h-12 object-cover rounded border"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-gray-900 truncate">{it.product.title}</p>
                            <p className="text-gray-500">
                              {it.variant ? `${it.variant} • ` : ""}Qty: {it.quantity}
                            </p>
                          </div>
                          <span className="font-bold">₹{it.price * it.quantity}</span>
                        </div>
                      ))}
                    </div>

                    {/* Delivery Address in Order */}
                    {order.address && (
                      <div className="bg-gray-50 rounded-md p-2.5 text-xs text-gray-700">
                        <strong className="text-gray-900">Delivery To:</strong>{" "}
                        {order.address.fullName} ({order.address.phone}) — {order.address.line1}, {order.address.city}, {order.address.state} - <strong>{order.address.pincode}</strong>
                      </div>
                    )}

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
    </div>
  );
}