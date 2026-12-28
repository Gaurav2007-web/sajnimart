import Link from "next/link";

export default function AboutPage() {
  return (
    <main className="max-w-4xl mx-auto px-4 py-12 text-gray-800 space-y-6">
      <Link href="/" className="text-sm text-pink-600 hover:underline">← Back to Klyra</Link>
      <h1 className="text-3xl font-bold">About Klyra</h1>
      <p className="text-gray-700 leading-relaxed">
        <strong>Klyra</strong> ek modern Indian online store hai jahan aapko fashion, ethnic wear, beauty, jewellery aur footwear ek hi jagah par milte hain. Hamara maqsad hai ki customers ko trendy, quality-checked products affordable prices par aur bharosemand service ke saath milein.
      </p>
      <div className="bg-pink-50 border border-pink-100 rounded-lg p-6 space-y-2">
        <h2 className="font-semibold text-pink-900">Why Shop With Klyra?</h2>
        <ul className="list-disc list-inside text-sm text-gray-700 space-y-1">
          <li>Carefully selected fashion, beauty, aur footwear collections</li>
          <li>Easy 5-day replacement policy</li>
          <li>Cash on Delivery (COD) aur secure online payments</li>
          <li>Dedicated support via WhatsApp (+91 7738353426) aur Email</li>
        </ul>
      </div>
      <p className="text-sm text-gray-500">
        Location: Majhgawn Kalan, Jalalpur, Jaunpur, Uttar Pradesh - 222146
      </p>
    </main>
  );
}