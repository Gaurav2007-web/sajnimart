"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, KeyRound, LogIn, UserPlus } from "lucide-react";

export default function AuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup" | "forgot">("login");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [resetUrl, setResetUrl] = useState<string | null>(null);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    role: "CUSTOMER",
  });

  const redirectByRole = (role: string) => {
    if (role === "DELIVERY") router.push("/delivery");
    else if (role === "ADMIN") router.push("/admin");
    else router.push("/account");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErr(null);
    setMsg(null);
    setResetUrl(null);

    try {
      if (mode === "login") {
        const res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: form.email, password: form.password }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Login failed");
        redirectByRole(data.user.role);
      } else if (mode === "signup") {
        const res = await fetch("/api/auth/signup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Signup failed");
        redirectByRole(data.user.role);
      } else {
        const res = await fetch("/api/auth/forgot-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: form.email }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Could not generate reset link");
        setMsg(data.message);
        setResetUrl(data.resetUrl);
      }
    } catch (error: unknown) {
      setErr(error instanceof Error ? error.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-5">
          <Link href="/" className="text-gray-500 hover:text-pink-600">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="text-xl font-bold text-gray-900">
            Klyra <span className="text-pink-600">Account</span>
          </h1>
          <div className="w-5" />
        </div>

        {/* Mode Tabs */}
        <div className="grid grid-cols-3 gap-1 bg-gray-100 p-1 rounded-lg mb-5 text-xs font-semibold">
          <button
            type="button"
            onClick={() => { setMode("login"); setErr(null); setMsg(null); setResetUrl(null); }}
            className={`py-2 rounded-md flex items-center justify-center gap-1 ${mode === "login" ? "bg-white text-pink-600 shadow-sm" : "text-gray-600"}`}
          >
            <LogIn className="w-3.5 h-3.5" /> Login
          </button>
          <button
            type="button"
            onClick={() => { setMode("signup"); setErr(null); setMsg(null); setResetUrl(null); }}
            className={`py-2 rounded-md flex items-center justify-center gap-1 ${mode === "signup" ? "bg-white text-pink-600 shadow-sm" : "text-gray-600"}`}
          >
            <UserPlus className="w-3.5 h-3.5" /> Sign Up
          </button>
          <button
            type="button"
            onClick={() => { setMode("forgot"); setErr(null); setMsg(null); setResetUrl(null); }}
            className={`py-2 rounded-md flex items-center justify-center gap-1 ${mode === "forgot" ? "bg-white text-pink-600 shadow-sm" : "text-gray-600"}`}
          >
            <KeyRound className="w-3.5 h-3.5" /> Reset
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === "signup" && (
            <>
              <input
                required
                placeholder="Full Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full border rounded-md px-3 py-2.5 text-sm"
              />
              <input
                placeholder="Mobile Number (optional)"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full border rounded-md px-3 py-2.5 text-sm"
              />
              <select
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="w-full border rounded-md px-3 py-2.5 text-sm bg-white"
              >
                <option value="CUSTOMER">Customer Account</option>
                <option value="DELIVERY">Delivery Partner Account</option>
              </select>
            </>
          )}

          <input
            required
            type="email"
            placeholder="Email Address"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full border rounded-md px-3 py-2.5 text-sm"
          />

          {mode !== "forgot" && (
            <input
              required
              type="password"
              placeholder={mode === "signup" ? "Create Password (min 6 chars)" : "Password"}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full border rounded-md px-3 py-2.5 text-sm"
            />
          )}

          {err && <p className="text-xs text-red-600 bg-red-50 border border-red-100 rounded p-2">{err}</p>}
          {msg && <p className="text-xs text-green-700 bg-green-50 border border-green-100 rounded p-2">{msg}</p>}

          {resetUrl && (
            <Link
              href={resetUrl}
              className="block text-center bg-gray-900 hover:bg-black text-white font-semibold py-2.5 rounded-md text-sm"
            >
              Reset Password Now
            </Link>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-pink-600 hover:bg-pink-700 disabled:opacity-60 text-white font-semibold py-2.5 rounded-md text-sm"
          >
            {loading
              ? "Please wait..."
              : mode === "login"
                ? "LOGIN"
                : mode === "signup"
                  ? "CREATE ACCOUNT"
                  : "GET RESET LINK"}
          </button>
        </form>

        <div className="mt-5 pt-4 border-t text-center text-xs text-gray-500">
          Admin ho?{" "}
          <Link href="/admin/login" className="text-pink-600 font-semibold hover:underline">
            Admin Login
          </Link>
        </div>
      </div>
    </div>
  );
}