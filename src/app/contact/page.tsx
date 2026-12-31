import Link from "next/link";

export default function Page() {
  return (
    <main className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-3xl mx-auto bg-white border border-gray-200 rounded-xl p-6 sm:p-8 space-y-4">
        <Link href="/" className="text-xs font-semibold text-pink-600 hover:underline">
          ← Back to Klyra Home
        </Link>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">Contact Us</h1>
        <div className="text-sm text-gray-700 leading-relaxed space-y-3">
          <p>Have a question about your order, sizing, or delivery? Reach out to our team:</p>
<ul className="list-disc pl-5 space-y-1">
  <li><strong>Email:</strong> gy7380319566@gmail.com</li>
  <li><strong>Support Hours:</strong> Monday to Saturday, 10:00 AM – 7:00 PM IST</li>
  <li><strong>Order Tracking:</strong> Visit the <a href="/orders" className="text-pink-600 underline">Orders</a> page with your Order Number.</li>
</ul>
        </div>
      </div>
    </main>
  );
}