import Link from "next/link";

export default function Page() {
  return (
    <main className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-3xl mx-auto bg-white border border-gray-200 rounded-xl p-6 sm:p-8 space-y-4">
        <Link href="/" className="text-xs font-semibold text-pink-600 hover:underline">
          ← Back to Klyra Home
        </Link>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">About Us</h1>
        <div className="text-sm text-gray-700 leading-relaxed space-y-3">
          <p><strong>Klyra</strong> is an Indian online marketplace bringing together fashion, beauty, skincare, jewellery, and footwear at honest everyday prices.</p>
<p>Every order is quality-checked before dispatch, backed by transparent pricing, Cash on Delivery (COD) availability, and a 5-day easy replacement policy.</p>
        </div>
      </div>
    </main>
  );
}