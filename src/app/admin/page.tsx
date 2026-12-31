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
  Pencil,
  Truck,
  Upload,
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

type VariantRow = {
  size: string;
  color: string;
  colorHex: string;
  price: string;
  stock: string;
  imageUrl: string;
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
  variants?: { id: string; size: string | null; color: string | null; stock: number }[];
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
type DeliveryPartner = { id: string; name: string; email: string; phone: string | null; createdAt: string };

const STATUSES = ["ORDERED", "PACKED", "SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED"];

const emptyVariant = (): VariantRow => ({
  size: "",
  color: "",
  colorHex: "#db2777",
  price: "",
  stock: "10",
  imageUrl: "",
});

export default function AdminPage() {
  const router = useRouter();
  const [tab, setTab] = useState<"orders" | "products" | "analytics" | "coupons" | "delivery">("orders");
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [categories, setCategories] = useState<Option[]>([]);
  const [brands, setBrands] = useState<Option[]>([]);
  const [partners, setPartners] = useState<DeliveryPartner[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);

  const [form, setForm] = useState({
    title: "",
    description: "",
    mrp: "",
    sellingPrice: "",
    imageUrls: "",
    categoryId: "",
    brandId: "",
  });

  const [variants, setVariants] = useState<VariantRow[]>([]);
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);

  const compressImageToDataUrl = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const MAX_W = 800;
          const scale = img.width > MAX_W ? MAX_W / img.width : 1;
          const canvas = document.createElement("canvas");
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext("2d");
          if (!ctx) return resolve(String(reader.result));
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL("image/jpeg", 0.78));
        };
        img.onerror = reject;
        img.src = String(reader.result);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const dataUrls = await Promise.all(files.map(compressImageToDataUrl));
    setUploadedImages((prev) => [...prev, ...dataUrls]);
    e.target.value = "";
  };

  const handleVariantImageUpload = async (idx: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await compressImageToDataUrl(file);
    updateVariantRow(idx, "imageUrl", dataUrl);
    e.target.value = "";
  };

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
      const [ordRes, prodRes, coupRes, dpRes] = await Promise.all([
        fetch("/api/admin/orders"),
        fetch("/api/admin/products"),
        fetch("/api/admin/coupons"),
        fetch("/api/admin/delivery-partners"),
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
      const dpData = await dpRes.json();
      if (Array.isArray(dpData)) setPartners(dpData);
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

  const addVariantRow = () => setVariants((prev) => [...prev, emptyVariant()]);
  const removeVariantRow = (idx: number) =>
    setVariants((prev) => prev.filter((_, i) => i !== idx));
  const updateVariantRow = (idx: number, field: keyof VariantRow, value: string) =>
    setVariants((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, [field]: value } : row))
    );

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        imageUrls: [
          ...uploadedImages,
          ...form.imageUrls.split(/[\n,]+/).map((u) => u.trim()).filter(Boolean),
        ],
        variants,
      }),
    });
    if (res.ok) {
      const created = await res.json();
      setProducts((prev) => [created, ...prev]);
      setForm({
        title: "",
        description: "",
        mrp: "",
        sellingPrice: "",
        imageUrls: "",
        categoryId: "",
        brandId: "",
      });
      setVariants([]);
      setUploadedImages([]);
      showToast("Product with variants added!");
    } else {
      const data = await res.json();
      alert(data.error || "Could not add product.");
    }
  };

  const startEditProduct = (p: Product) => {
    setEditingId(p.id);
    setForm({
      title: p.title,
      description: "",
      mrp: String(p.mrp),
      sellingPrice: String(p.sellingPrice),
      imageUrls: "",
      categoryId: "",
      brandId: "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleUpdateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId) return;
    const res = await fetch("/api/admin/products", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: editingId, ...form }),
    });
    if (res.ok) {
      const updated = await res.json();
      setProducts((prev) => prev.map((p) => (p.id === editingId ? updated : p)));
      setEditingId(null);
      setForm({ title: "", description: "", mrp: "", sellingPrice: "", imageUrls: "", categoryId: "", brandId: "" });
      showToast("Product updated!");
    } else {
      const data = await res.json();
      alert(data.error || "Could not update product.");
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
              Klyra <span className="text-pink-600">Admin</span>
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
          <button
            onClick={() => setTab("delivery")}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-semibold ${
              tab === "delivery" ? "bg-pink-600 text-white" : "bg-white border text-gray-700"
            }`}
          >
            <Truck className="w-4 h-4" />
            Delivery ({partners.length})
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
                      - {item.product.title} {item.variant ? `(${item.variant})` : ""} × {item.quantity} — ₹{item.price * item.quantity}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : tab === "products" ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form onSubmit={editingId ? handleUpdateProduct : handleAddProduct} className="lg:col-span-5 bg-white border rounded-lg p-5 h-fit space-y-3">
              <h2 className="font-bold text-gray-900 flex items-center gap-1.5 mb-2">
                {editingId ? "Edit Product" : <><Plus className="w-4 h-4 text-pink-600" /> Add New Product & Variants</>}
              </h2>
              <input required placeholder="Product Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full border rounded-md px-3 py-2 text-sm" />
              <div className="grid grid-cols-2 gap-2">
                <input required type="number" placeholder="MRP (₹)" value={form.mrp} onChange={(e) => setForm({ ...form, mrp: e.target.value })} className="w-full border rounded-md px-3 py-2 text-sm" />
                <input required type="number" placeholder="Selling Price (₹)" value={form.sellingPrice} onChange={(e) => setForm({ ...form, sellingPrice: e.target.value })} className="w-full border rounded-md px-3 py-2 text-sm" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <select required value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} className="w-full border rounded-md px-3 py-2 text-sm bg-white">
                  <option value="">Select Category</option>
                  {categories.map((c) => (<option key={c.id} value={c.id}>{c.name}</option>))}
                </select>
                <select required value={form.brandId} onChange={(e) => setForm({ ...form, brandId: e.target.value })} className="w-full border rounded-md px-3 py-2 text-sm bg-white">
                  <option value="">Select Brand</option>
                  {brands.map((b) => (<option key={b.id} value={b.id}>{b.name}</option>))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-semibold text-gray-700">
                  Product Images (Gallery se direct upload karein ya URL daalein)
                </label>
                <label className="flex items-center justify-center gap-2 border-2 border-dashed border-pink-300 bg-pink-50/50 hover:bg-pink-50 text-pink-700 font-semibold text-xs py-3 rounded-md cursor-pointer transition">
                  <Upload className="w-4 h-4" />
                  Gallery / PC se Photos Choose Karein (Multiple)
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleGalleryUpload}
                    className="hidden"
                  />
                </label>
                {uploadedImages.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {uploadedImages.map((src, i) => (
                      <div key={i} className="relative w-14 h-14 border rounded overflow-hidden">
                        <img src={src} alt="" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setUploadedImages((prev) => prev.filter((_, idx) => idx !== i))}
                          className="absolute top-0 right-0 bg-red-600 text-white text-[10px] px-1 leading-tight"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                <textarea
                  rows={2}
                  placeholder="Ya URL paste karein (ek line mein 1 URL — optional)"
                  value={form.imageUrls}
                  onChange={(e) => setForm({ ...form, imageUrls: e.target.value })}
                  className="w-full border rounded-md px-3 py-2 text-xs"
                />
              </div>

              <textarea rows={2} placeholder="Short Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full border rounded-md px-3 py-2 text-sm" />

              {/* Variants Builder */}
              <div className="border-t pt-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-800">
                    Variants (Size / Color / Price / Stock)
                  </span>
                  <button
                    type="button"
                    onClick={addVariantRow}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-pink-600 hover:bg-pink-50 border border-pink-200 px-2.5 py-1 rounded-md"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Variant
                  </button>
                </div>

                {variants.map((v, idx) => (
                  <div key={idx} className="bg-gray-50 border rounded-md p-2.5 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-gray-600">Variant #{idx + 1}</span>
                      <button
                        type="button"
                        onClick={() => removeVariantRow(idx)}
                        className="text-red-500 hover:text-red-700 text-xs"
                      >
                        Remove
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      <input placeholder="Size (e.g. M, L, XL)" value={v.size} onChange={(e) => updateVariantRow(idx, "size", e.target.value)} className="border rounded px-2 py-1 text-xs bg-white" />
                      <input placeholder="Color (e.g. Red)" value={v.color} onChange={(e) => updateVariantRow(idx, "color", e.target.value)} className="border rounded px-2 py-1 text-xs bg-white" />
                      <input type="number" placeholder="Price (optional ₹)" value={v.price} onChange={(e) => updateVariantRow(idx, "price", e.target.value)} className="border rounded px-2 py-1 text-xs bg-white" />
                      <input type="number" placeholder="Stock" value={v.stock} onChange={(e) => updateVariantRow(idx, "stock", e.target.value)} className="border rounded px-2 py-1 text-xs bg-white" />
                    </div>
                    <div className="flex items-center gap-2">
                      <input type="color" value={v.colorHex} onChange={(e) => updateVariantRow(idx, "colorHex", e.target.value)} className="w-8 h-7 border rounded bg-white cursor-pointer" title="Color Hex" />
                      <input placeholder="Variant Photo URL" value={v.imageUrl.startsWith("data:") ? "Uploaded from gallery ✓" : v.imageUrl} onChange={(e) => updateVariantRow(idx, "imageUrl", e.target.value)} className="flex-1 border rounded px-2 py-1 text-xs bg-white" />
                      <label className="text-[11px] font-semibold text-pink-600 border border-pink-200 bg-white px-2 py-1 rounded cursor-pointer hover:bg-pink-50 whitespace-nowrap">
                        Upload
                        <input type="file" accept="image/*" onChange={(e) => handleVariantImageUpload(idx, e)} className="hidden" />
                      </label>
                    </div>
                  </div>
                ))}
              </div>

              <button type="submit" className="w-full bg-pink-600 hover:bg-pink-700 text-white font-semibold py-2.5 rounded-md text-sm">
                {editingId ? "SAVE CHANGES" : "ADD PRODUCT"}
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {products.map((p) => (
                <div key={p.id} className="bg-white border rounded-lg p-3 flex items-center gap-4">
                  <img src={p.images[0] || "https://via.placeholder.com/100"} alt={p.title} className="w-16 h-16 object-cover rounded border" />
                  <div className="flex-1 min-w-0">
                    <Link href={`/product/${p.slug}`} className="font-semibold text-sm text-gray-900 hover:text-pink-600 truncate block">{p.title}</Link>
                    <p className="text-xs text-gray-500">
                      {p.brand.name} • {p.category.name} • {p.images.length} photos
                      {p.variants && p.variants.length > 0 ? ` • ${p.variants.length} variants` : ""}
                    </p>
                    <p className="text-xs font-bold text-gray-900 mt-0.5">
                      ₹{p.sellingPrice} <span className="line-through text-gray-400 font-normal">₹{p.mrp}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button onClick={() => startEditProduct(p)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-md" title="Edit"><Pencil className="w-4 h-4" /></button>
                    <button onClick={() => handleDeleteProduct(p.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-md">
                    <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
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
        ) : tab === "coupons" ? (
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
        ) : (
          <div className="bg-white border border-gray-200 rounded-lg p-5">
            <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Truck className="w-5 h-5 text-pink-600" />
              Registered Delivery Partners ({partners.length})
            </h2>
            {partners.length === 0 ? (
              <p className="text-sm text-gray-500">
                Abhi koi delivery partner registered nahi hai.{" "}
                <span className="font-semibold text-gray-700">/login → Sign Up → Delivery Partner Account</span> se register karein.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {partners.map((partner) => (
                  <div key={partner.id} className="border rounded-lg p-4 bg-gray-50 flex flex-col gap-1">
                    <p className="font-bold text-gray-900">{partner.name}</p>
                    <p className="text-xs text-gray-600">{partner.email}</p>
                    <p className="text-xs text-gray-700">
                      Phone: <span className="font-semibold">{partner.phone || "Not provided"}</span>
                    </p>
                    <p className="text-[11px] text-gray-400">
                      Joined: {new Date(partner.createdAt).toLocaleDateString("en-IN")}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}