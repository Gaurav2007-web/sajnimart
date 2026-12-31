"use client";

import { useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";

function ResetForm() {
  const params = useSearchParams();
  const router = useRouter();
  const token = params.get("token") || "";
  const [newPassword, setNewPassword] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErr(null);
    setMsg(null);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Reset failed");
      setMsg(data.message);
      setTimeout(() => router.push("/login"), 1500);
    } catch (error: unknown) {
      setErr(error instanceof Error ? error.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md bg-white border rounded-xl p-6 shadow-sm">
      <h1 className="text-xl font-bold text-gray-900 mb-4">Set New Password</h1>
      <form onSubmit={handleSubmit} className="space-y-3">
        <input
          required
          minLength={6}
          type="password"
          placeholder="Enter new password (min 6 chars)"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          className="w-full border rounded-md px-3 py-2.5 text-sm"
        />
        {err && <p className="text-xs text-red-600">{err}</p>}
        {msg && <p className="text-xs text-green-700 font-semibold">{msg}</p>}
        <button
          type="submit"
          disabled={loading || !token}
          className="w-full bg-pink-600 hover:bg-pink-700 disabled:opacity-60 text-white font-semibold py-2.5 rounded-md text-sm"
        >
          {loading ? "Updating..." : "UPDATE PASSWORD"}
        </button>
      </form>
      <div className="mt-4 text-center text-xs">
        <Link href="/login" className="text-pink-600 hover:underline">Back to Login</Link>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <Suspense fallback={<div className="text-sm text-gray-500">Loading...</div>}>
        <ResetForm />
      </Suspense>
    </div>
  );
}