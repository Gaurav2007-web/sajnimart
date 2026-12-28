import Link from "next/link";

export default function TermsPage() {
  return (
    <main className="max-w-4xl mx-auto px-4 py-12 text-gray-800 space-y-5">
      <Link href="/" className="text-sm text-pink-600 hover:underline">← Back to Klyra</Link>
      <h1 className="text-3xl font-bold">Terms & Conditions</h1>
      <div className="space-y-4 text-sm text-gray-700 leading-relaxed">
        <section>
          <h2 className="text-base font-semibold text-gray-900 mb-1">1. General</h2>
          <p>Klyra website use karke aur order place karke aap in terms aur policies se agree karte hain.</p>
        </section>
        <section>
          <h2 className="text-base font-semibold text-gray-900 mb-1">2. Pricing & Availability</h2>
          <p>Saari prices INR (₹) mein hain. Kisi bhi product ki availability ya price bina prior notice ke update ho sakti hai.</p>
        </section>
        <section>
          <h2 className="text-base font-semibold text-gray-900 mb-1">3. Cancellations & Replacements</h2>
          <p>Orders dispatch hone se pehle cancel kiye ja sakte hain. Delivery ke baad 5-day replacement policy lagu hoti hai.</p>
        </section>
        <section>
          <h2 className="text-base font-semibold text-gray-900 mb-1">4. Jurisdiction</h2>
          <p>Ye website Klyra (Majhgawn Kalan, Jalalpur, Jaunpur, Uttar Pradesh - 222146) dwara operate ki jaati hai.</p>
        </section>
      </div>
    </main>
  );
}