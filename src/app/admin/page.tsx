"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  BarChart3,
  FileText,
  LogOut,
  Package,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
} from "lucide-react";

type Order = {
  id: string;
  orderNumber: string;
  totalAmount: number;
  paymentMethod: string;
  status: string;
  createdAt: string;
  user: { name: string; phone: string | null };
  address: { city: string; state: string; pincode: string; line1: string };
  items: {
    id: string;
    quantity: number;
    price: number;
    variant: string | null;
    product: { title: string };
  }[];
};

type Product = {
  id: string;
  title: string;
  slug: string;
  mrp: number;
  sellingPrice: number;
  images: string[];
  brand: { name: string };
  category: { name: string };
};

type Coupon = {
  id: string;
  code: string;
  type: string;
  value: number;
  minOrder: number;
  isActive: boolean;
};

type Option = { id: string; name: string };

const STATUSES = ["ORDERED", "PACKED", "SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED"];

export default function AdminPage() {
  const router = useRouter();
  const [tab, setTab] = useState<"orders" | "products" | "analytics" | "coupons">("orders");
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [categories, setCategories] = useState<Option[]>([]);
  const [brands, setBrands] = useState<Option[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);

  const [form, setForm] = useState({
    title: "",
    description: "",
    mrp: "",
    sellingPrice: "",
    imageUrl: "",
    categoryId: "",
    brandId: "",
  });

  const [couponForm, setCouponForm] = useState({
    code: "",
    type: "PERCENT",
    value: "",
    minOrder: "0",
  });

  const showToast = (text: string) => {
    setMsg(text);
    setTimeout(() => setMsg(null), 2500);
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const [ordRes, prodRes, coupRes] = await Promise.all([
        fetch("/api/admin/orders"),
        fetch("/api/admin/products"),
        fetch("/api/admin/coupons"),
      ]);
      if (ordRes.status === 401) {
        router.push("/admin/login");
        return;
      }
      const ordData = await ordRes.json();
      const prodData = await prodRes.json();
      const coupData = await coupRes.json();
      if (Array.isArray(ordData)) setOrders(ordData);
      if (prodData.products) setProducts(prodData.products);
      if (prodData.categories) setCategories(prodData.categories);
      if (prodData.brands) setBrands(prodData.brands);
      if (Array.isArray(coupData)) setCoupons(coupData);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
  };

  const handleStatusChange = async (orderId: string, status: string) => {
    const res = await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId, status }),
    });
    if (res.ok) {
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
      showToast("Order status updated!");
    }
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      const created = await res.json();
      setProducts((prev) => [created, ...prev]);
      setForm({ title: "", description: "", mrp: "", sellingPrice: "", imageUrl: "", categoryId: "", brandId: "" });
      showToast("Product added!");
    }
  };

  const handleDeleteProduct = async (id: string) => {
    const res = await fetch(`/api/admin/products?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p.id !== id));
      showToast("Product deleted.");
    } else {
      const data = await res.json();
      alert(data.error || "Could not delete product.");
    }
  };

  const handleAddCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(couponForm),
    });
    if (res.ok) {
      const created = await res.json();
      setCoupons((prev) => [created, ...prev]);
      setCouponForm({ code: "", type: "PERCENT", value: "", minOrder: "0" });
      showToast("Coupon created!");
    } else {
      const data = await res.json();
      alert(data.error || "Could not create coupon.");
    }
  };

  const handleDeleteCoupon = async (id: string) => {
    const res = await fetch(`/api/admin/coupons?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setCoupons((prev) => prev.filter((c) => c.id !== id));
      showToast("Coupon deleted.");
    }
  };

  const activeOrders = orders.filter((o) => o.status !== "CANCELLED");
  const totalRevenue = activeOrders.reduce((sum, o) => sum + o.totalAmount, 0);
  const avgOrderValue = activeOrders.length > 0 ? Math.round(totalRevenue / activeOrders.length) : 0;

  const statusCounts = STATUSES.map((s) => ({
    status: s,
    count: orders.filter((o) => o.status === s).length,
  }));

  const productSalesMap: Record<string, { title: string; qty: number; revenue: number }> = {};
  for (const ord of activeOrders) {
    for (const item of ord.items) {
      const key = item.product.title;
      if (!productSalesMap[key]) {
        productSalesMap[key] = { title: key, qty: 0, revenue: 0 };
      }
      productSalesMap[key].qty += item.quantity;
      productSalesMap[key].revenue += item.price * item.quantity;
    }
  }
  const topProducts = Object.values(productSalesMap).sort((a, b) => b.revenue - a.revenue);

  return (
    <div className="min-h-screen bg-gray-50 py-6 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Link href="/" className="text-gray-600 hover:text-pink-600">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <h1 className="text-2xl font-bold text-gray-900">
              SajniMart <span className="text-pink-600">Admin</span>
            </h1>
          </div>
          <div className="flex items-center gap-3">
            {msg && (
              <span className="bg-green-100 text-green-800 text-xs font-semibold px-3 py-1.5 rounded-full">
                {msg}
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

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          <div className="bg-white border rounded-lg p-4">
            <p className="text-xs text-gray-500 uppercase font-semibold">Total Orders</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{orders.length}</p>
          </div>
          <div className="bg-white border rounded-lg p-4">
            <p className="text-xs text-gray-500 uppercase font-semibold">Revenue</p>
            <p className="text-2xl font-bold text-green-700 mt-1">₹{totalRevenue}</p>
          </div>
          <div className="bg-white border rounded-lg p-4">
            <p className="text-xs text-gray-500 uppercase font-semibold">Avg Order</p>
            <p className="text-2xl font-bold text-indigo-600 mt-1">₹{avgOrderValue}</p>
          </div>
          <div className="bg-white border rounded-lg p-4">
            <p className="text-xs text-gray-500 uppercase font-semibold">Products</p>
            <p className="text-2xl font-bold text-pink-600 mt-1">{products.length}</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 mb-5">
          <button
            onClick={() => setTab("orders")}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-semibold ${
              tab === "orders" ? "bg-pink-600 text-white" : "bg-white border text-gray-700"
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            Orders ({orders.length})
          </button>
          <button
            onClick={() => setTab("products")}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-semibold ${
              tab === "products" ? "bg-pink-600 text-white" : "bg-white border text-gray-700"
            }`}
          >
            <Package className="w-4 h-4" />
            Products ({products.length})
          </button>
          <button
            onClick={() => setTab("analytics")}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-semibold ${
              tab === "analytics" ? "bg-pink-600 text-white" : "bg-white border text-gray-700"
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            Analytics
          </button>
          <button
            onClick={() => setTab("coupons")}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-semibold ${
              tab === "coupons" ? "bg-pink-600 text-white" : "bg-white border text-gray-700"
            }`}
          >
            <Tag className="w-4 h-4" />
            Coupons ({coupons.length})
          </button>
        </div>

        {loading ? (
          <div className="bg-white border rounded-lg p-10 text-center text-gray-500">Loading...</div>
        ) : tab === "orders" ? (
          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order.id} className="bg-white border rounded-lg p-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3 mb-3">
                  <div>
                    <p className="font-bold text-gray-900">{order.orderNumber}</p>
                    <p className="text-xs text-gray-500">
                      {order.user.name} • {order.user.phone} • {order.paymentMethod}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Link
                      href={`/orders/invoice/${order.orderNumber}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-pink-600 hover:underline"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      Invoice
                    </Link>
                    <span className="font-bold text-gray-900">₹{order.totalAmount}</span>
                    <select
                      value={order.status}
                      onChange={(e) => handleStatusChange(order.id, e.target.value)}
                      className="border border-gray-300 rounded-md px-2.5 py-1.5 text-xs font-semibold bg-gray-50"
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <p className="text-xs text-gray-600 mb-2">
                  <strong>Address:</strong> {order.address.line1}, {order.address.city}, {order.address.state} - {order.address.pincode}
                </p>
                <div className="text-xs text-gray-700 space-y-1">
                  {order.items.map((item) => (
                    <div key={item.id}>
                      • {item.product.title} {item.variant ? `(${item.variant})` : ""} × {item.quantity} — ₹{item.price * item.quantity}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : tab === "products" ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form onSubmit={handleAddProduct} className="lg:col-span-4 bg-white border rounded-lg p-5 h-fit space-y-3">
              <h2 className="font-bold text-gray-900 flex items-center gap-1.5 mb-2">
                <Plus className="w-4 h-4 text-pink-600" /> Add New Product
              </h2>
              <input required placeholder="Product Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full border rounded-md px-3 py-2 text-sm" />
              <div className="grid grid-cols-2 gap-2">
                <input required type="number" placeholder="MRP (₹)" value={form.mrp} onChange={(e) => setForm({ ...form, mrp: e.target.value })} className="w-full border rounded-md px-3 py-2 text-sm" />
                <input required type="number" placeholder="Price (₹)" value={form.sellingPrice} onChange={(e) => setForm({ ...form, sellingPrice: e.target.value })} className="w-full border rounded-md px-3 py-2 text-sm" />
              </div>
              <select required value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} className="w-full border rounded-md px-3 py-2 text-sm bg-white">
                <option value="">Select Category</option>
                {categories.map((c) => (<option key={c.id} value={c.id}>{c.name}</option>))}
              </select>
              <select required value={form.brandId} onChange={(e) => setForm({ ...form, brandId: e.target.value })} className="w-full border rounded-md px-3 py-2 text-sm bg-white">
                <option value="">Select Brand</option>
                {brands.map((b) => (<option key={b.id} value={b.id}>{b.name}</option>))}
              </select>
              <input placeholder="Image URL (optional)" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} className="w-full border rounded-md px-3 py-2 text-sm" />
              <textarea rows={2} placeholder="Short Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full border rounded-md px-3 py-2 text-sm" />
              <button type="submit" className="w-full bg-pink-600 hover:bg-pink-700 text-white font-semibold py-2.5 rounded-md text-sm">ADD PRODUCT</button>
            </form>
            <div className="lg:col-span-8 space-y-3">
              {products.map((p) => (
                <div key={p.id} className="bg-white border rounded-lg p-3 flex items-center gap-4">
                  <img src={p.images[0] || "https://via.placeholder.com/100"} alt={p.title} className="w-16 h-16 object-cover rounded border" />
                  <div className="flex-1 min-w-0">
                    <Link href={`/product/${p.slug}`} className="font-semibold text-sm text-gray-900 hover:text-pink-600 truncate block">{p.title}</Link>
                    <p className="text-xs text-gray-500">{p.brand.name} • {p.category.name}</p>
                    <p className="text-xs font-bold text-gray-900 mt-0.5">₹{p.sellingPrice} <span className="line-through text-gray-400 font-normal">₹{p.mrp}</span></p>
                  </div>
                  <button onClick={() => handleDeleteProduct(p.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-md"><Trash2 className="w-4 h-4" /></button>
                </div>
              ))}
            </div>
          </div>
        ) : tab === "analytics" ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border rounded-lg p-5">
              <h2 className="font-bold text-gray-900 mb-4">Order Status Breakdown</h2>
              <div className="space-y-3">
                {statusCounts.map((s) => {
                  const pct = orders.length > 0 ? Math.round((s.count / orders.length) * 100) : 0;
                  return (
                    <div key={s.status}>
                      <div className="flex justify-between text-xs font-semibold mb-1">
                        <span>{s.status.replaceAll("_", " ")}</span>
                        <span>{s.count} ({pct}%)</span>
                      </div>
                      <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full bg-pink-600 rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="bg-white border rounded-lg p-5">
              <h2 className="font-bold text-gray-900 mb-4">Top-Selling Products</h2>
              {topProducts.length === 0 ? (
                <p className="text-sm text-gray-500">No sales data yet.</p>
              ) : (
                <div className="space-y-3">
                  {topProducts.map((tp) => (
                    <div key={tp.title} className="flex items-center justify-between border-b pb-2 last:border-b-0 text-sm">
                      <div className="min-w-0 pr-3">
                        <p className="font-medium text-gray-900 truncate">{tp.title}</p>
                        <p className="text-xs text-gray-500">{tp.qty} units sold</p>
                      </div>
                      <span className="font-bold text-green-700">₹{tp.revenue}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form onSubmit={handleAddCoupon} className="lg:col-span-4 bg-white border rounded-lg p-5 h-fit space-y-3">
              <h2 className="font-bold text-gray-900 flex items-center gap-1.5 mb-2">
                <Tag className="w-4 h-4 text-pink-600" /> Create Coupon
              </h2>
              <input required placeholder="Code (e.g. FESTIVE20)" value={couponForm.code} onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })} className="w-full border rounded-md px-3 py-2 text-sm uppercase" />
              <select value={couponForm.type} onChange={(e) => setCouponForm({ ...couponForm, type: e.target.value })} className="w-full border rounded-md px-3 py-2 text-sm bg-white">
                <option value="PERCENT">Percentage (%)</option>
                <option value="FLAT">Flat Amount (₹)</option>
              </select>
              <input required type="number" placeholder="Discount Value" value={couponForm.value} onChange={(e) => setCouponForm({ ...couponForm, value: e.target.value })} className="w-full border rounded-md px-3 py-2 text-sm" />
              <input type="number" placeholder="Min Order Amount (₹)" value={couponForm.minOrder} onChange={(e) => setCouponForm({ ...couponForm, minOrder: e.target.value })} className="w-full border rounded-md px-3 py-2 text-sm" />
              <button type="submit" className="w-full bg-pink-600 hover:bg-pink-700 text-white font-semibold py-2.5 rounded-md text-sm">CREATE COUPON</button>
            </form>
            <div className="lg:col-span-8 space-y-3">
              {coupons.length === 0 ? (
                <div className="bg-white border rounded-lg p-8 text-center text-sm text-gray-500">No coupons created yet.</div>
              ) : (
                coupons.map((c) => (
                  <div key={c.id} className="bg-white border rounded-lg p-4 flex items-center justify-between">
                    <div>
                      <p className="font-bold text-gray-900">{c.code}</p>
                      <p className="text-xs text-gray-500">
                        {c.type === "PERCENT" ? `${c.value}% OFF` : `₹${c.value} OFF`} • Min Order: ₹{c.minOrder}
                      </p>
                    </div>
                    <button onClick={() => handleDeleteCoupon(c.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-md"><Trash2 className="w-4 h-4" /></button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}