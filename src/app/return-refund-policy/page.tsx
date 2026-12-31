import Link from "next/link";

export default function Page() {
  return (
    <main className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-3xl mx-auto bg-white border border-gray-200 rounded-xl p-6 sm:p-8 space-y-4">
        <Link href="/" className="text-xs font-semibold text-pink-600 hover:underline">
          ← Back to Klyra Home
        </Link>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">Return & Refund Policy</h1>
        <div className="text-sm text-gray-700 leading-relaxed space-y-3">
          <ul className="list-disc pl-5 space-y-1">
  <li><strong>5-Day Easy Replacement:</strong> If you receive a damaged, defective, or wrong item, request a replacement within 5 days of delivery.</li>
  <li><strong>Condition:</strong> Item should be unused with original tags and packaging intact.</li>
  <li><strong>Refund Timeline:</strong> Approved refunds for prepaid orders are typically processed within 5–7 business days to the original payment method.</li>
  <li><strong>How to Request:</strong> Open <a href="/orders" className="text-pink-600 underline">My Orders</a> or contact support with your Order Number and a clear photo of the item.</li>
</ul>
        </div>
      </div>
    </main>
  );
}