import Link from "next/link";

export default function Page() {
  return (
    <main className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-3xl mx-auto bg-white border border-gray-200 rounded-xl p-6 sm:p-8 space-y-4">
        <Link href="/" className="text-xs font-semibold text-pink-600 hover:underline">
          ← Back to Klyra Home
        </Link>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">Terms & Conditions</h1>
        <div className="text-sm text-gray-700 leading-relaxed space-y-3">
          <ul className="list-disc pl-5 space-y-1">
  <li>All prices on Klyra are listed in INR (₹) and may change without prior notice.</li>
  <li>Orders are confirmed subject to product availability and valid pincode/address details.</li>
  <li>Coupons created by Klyra Admin apply only when active, non-expired, and meeting minimum order value.</li>
  <li>Any misuse of COD orders or fraudulent claims may lead to order cancellation.</li>
</ul>
        </div>
      </div>
    </main>
  );
}