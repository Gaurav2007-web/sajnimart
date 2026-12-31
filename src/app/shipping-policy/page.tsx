import Link from "next/link";

export default function Page() {
  return (
    <main className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-3xl mx-auto bg-white border border-gray-200 rounded-xl p-6 sm:p-8 space-y-4">
        <Link href="/" className="text-xs font-semibold text-pink-600 hover:underline">
          ← Back to Klyra Home
        </Link>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">Shipping Policy</h1>
        <div className="text-sm text-gray-700 leading-relaxed space-y-3">
          <ul className="list-disc pl-5 space-y-1">
  <li><strong>Processing Time:</strong> Orders are typically packed and dispatched within 24–48 business hours.</li>
  <li><strong>Estimated Delivery:</strong> 3–7 business days across India depending on your pincode.</li>
  <li><strong>Shipping Charges:</strong> Free delivery is shown on eligible products at checkout.</li>
  <li><strong>Tracking:</strong> Track live status anytime from the <a href="/orders" className="text-pink-600 underline">Orders</a> page.</li>
</ul>
        </div>
      </div>
    </main>
  );
}