"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, KeyRound, Lock, ShieldCheck, Smartphone, Truck, User } from "lucide-react";

export default function UnifiedLoginPage() {
  const router = useRouter();
  const [tab, setTab] = useState<"otp" | "password">("otp");

  // OTP states
  const [identifier, setIdentifier] = useState("");
  const [otp, setOtp] = useState("");
  const [name, setName] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [devOtp, setDevOtp] = useState<string | null>(null);

  // Password states (Admin / Delivery / Email users)
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const redirectByRole = (role?: string) => {
    if (role === "ADMIN") window.location.href = "/admin";
    else if (role === "DELIVERY") window.location.href = "/delivery";
    else window.location.href = "/orders";
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMsg(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not send OTP");
      setOtpSent(true);
      setMsg(data.message);
      if (data.devOtp) setDevOtp(data.devOtp);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, otp, name }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Invalid OTP");
      redirectByRole(data.user?.role);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "OTP verification failed");
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Invalid email or password.");
      redirectByRole(data.user?.role);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white border border-gray-200 rounded-xl p-8 max-w-md w-full shadow-sm">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs text-gray-500 hover:text-pink-600 mb-5"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Store
        </Link>

        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-full bg-pink-100 text-pink-600 flex items-center justify-center">
            {tab === "otp" ? <Smartphone className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">SajniMart Login</h1>
            <p className="text-xs text-gray-500">
              {tab === "otp" ? "Instant OTP Login & Sign Up" : "Admin & Delivery Staff Portal"}
            </p>
          </div>
        </div>

        {/* Mode Toggle */}
        <div className="grid grid-cols-2 bg-gray-100 p-1 rounded-lg mb-5 text-sm font-semibold">
          <button
            type="button"
            onClick={() => { setTab("otp"); setError(null); }}
            className={`py-2 rounded-md transition flex items-center justify-center gap-1.5 ${
              tab === "otp" ? "bg-white text-pink-600 shadow-sm" : "text-gray-600"
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            OTP Login
          </button>
          <button
            type="button"
            onClick={() => { setTab("password"); setError(null); }}
            className={`py-2 rounded-md transition flex items-center justify-center gap-1.5 ${
              tab === "password" ? "bg-white text-pink-600 shadow-sm" : "text-gray-600"
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" />
            Staff Login
          </button>
        </div>

        {tab === "otp" ? (
          !otpSent ? (
            <form onSubmit={handleSendOtp} className="space-y-3.5 text-sm">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Mobile Number or Email *
                </label>
                <input
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="e.g. 9876543210 ya you@email.com"
                  className="w-full border border-gray-300 rounded-md px-3 py-2.5 outline-none focus:border-pink-600"
                />
              </div>
              {error && <p className="text-xs text-red-600 font-medium">{error}</p>}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-pink-600 hover:bg-pink-700 disabled:opacity-60 text-white font-semibold py-2.5 rounded-md shadow-sm"
              >
                {loading ? "Sending OTP..." : "Get OTP"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-3.5 text-sm">
              {msg && <p className="text-xs text-green-700 font-medium">{msg}</p>}
              {devOtp && (
                <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded-md p-2.5 text-xs">
                  <strong>Dev Mode OTP:</strong> <span className="font-mono font-bold text-sm">{devOtp}</span>
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Enter 6-Digit OTP *
                </label>
                <input
                  required
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  placeholder="••••••"
                  className="w-full border border-gray-300 rounded-md px-3 py-2.5 text-center tracking-[0.4em] font-bold text-lg outline-none focus:border-pink-600"
                />
              </div>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your Name (optional for new account)"
                className="w-full border border-gray-300 rounded-md px-3 py-2.5 outline-none focus:border-pink-600"
              />
              {error && <p className="text-xs text-red-600 font-medium">{error}</p>}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-pink-600 hover:bg-pink-700 disabled:opacity-60 text-white font-semibold py-2.5 rounded-md shadow-sm"
              >
                {loading ? "Verifying..." : "Verify & Continue"}
              </button>
              <button
                type="button"
                onClick={() => { setOtpSent(false); setOtp(""); setDevOtp(null); setError(null); }}
                className="w-full text-xs text-gray-500 hover:text-pink-600 font-medium"
              >
                Change Number / Resend OTP
              </button>
            </form>
          )
        ) : (
          <form onSubmit={handlePasswordLogin} className="space-y-3.5 text-sm">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Staff Email (admin@sajnimart.com)"
              className="w-full border border-gray-300 rounded-md px-3 py-2.5 outline-none focus:border-pink-600"
            />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full border border-gray-300 rounded-md px-3 py-2.5 outline-none focus:border-pink-600"
            />
            {error && <p className="text-xs text-red-600 font-medium">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gray-900 hover:bg-gray-800 disabled:opacity-60 text-white font-semibold py-2.5 rounded-md shadow-sm"
            >
              {loading ? "Signing in..." : "Login to Dashboard"}
            </button>
          </form>
        )}

        <div className="mt-6 pt-4 border-t grid grid-cols-3 gap-2 text-center text-[11px] text-gray-500">
          <div className="flex flex-col items-center gap-1">
            <User className="w-4 h-4 text-pink-600" />
            <span>Customer</span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <ShieldCheck className="w-4 h-4 text-indigo-600" />
            <span>Admin</span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <Truck className="w-4 h-4 text-green-600" />
            <span>Delivery</span>
          </div>
        </div>
      </div>
    </div>
  );
}