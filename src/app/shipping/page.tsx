import Link from "next/link";

export default function ShippingPage() {
  return (
    <main className="max-w-4xl mx-auto px-4 py-12 text-gray-800 space-y-5">
      <Link href="/" className="text-sm text-pink-600 hover:underline">← Back to Klyra</Link>
      <h1 className="text-3xl font-bold">Shipping Policy</h1>
      <div className="space-y-4 text-sm text-gray-700 leading-relaxed">
        <section>
          <h2 className="text-base font-semibold text-gray-900 mb-1">Order Processing</h2>
          <p>Saare orders confirmation ke 1–2 business days ke andar pack aur dispatch kiye jaate hain.</p>
        </section>
        <section>
          <h2 className="text-base font-semibold text-gray-900 mb-1">Delivery Time</h2>
          <p>Location ke hisaab se estimated delivery time typically <strong>3–7 working days</strong> hota hai. Order dispatch hone ke baad aap <Link href="/orders" className="text-pink-600 hover:underline">Track Order</Link> page par status dekh sakte hain.</p>
        </section>
        <section>
          <h2 className="text-base font-semibold text-gray-900 mb-1">Shipping Address & Support</h2>
          <p>
            Dispatch hub: Majhgawn Kalan, Jalalpur, Jaunpur, Uttar Pradesh - 222146.<br />
            Delivery se jude kisi bhi sawaal ke liye WhatsApp karein: +91 7738353426.
          </p>
        </section>
      </div>
    </main>
  );
}