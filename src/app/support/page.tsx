import Link from "next/link";

export default function Page() {
  return (
    <main className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-3xl mx-auto bg-white border border-gray-200 rounded-xl p-6 sm:p-8 space-y-4">
        <Link href="/" className="text-xs font-semibold text-pink-600 hover:underline">
          ← Back to Klyra Home
        </Link>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">Customer Support</h1>
        <div className="text-sm text-gray-700 leading-relaxed space-y-3">
          <p>Need quick help? Use the links below:</p>
<ul className="list-disc pl-5 space-y-1">
  <li><a href="/orders" className="text-pink-600 underline">Track My Order</a> — Enter your Order Number to view live status.</li>
  <li><a href="/return-refund-policy" className="text-pink-600 underline">5-Day Replacement & Refunds</a></li>
  <li><a href="/shipping-policy" className="text-pink-600 underline">Shipping & Delivery Timelines</a></li>
  <li><a href="/contact" className="text-pink-600 underline">Contact Support Directly</a></li>
</ul>
        </div>
      </div>
    </main>
  );
}