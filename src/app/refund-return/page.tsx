import Link from "next/link";

export default function RefundReturnPage() {
  return (
    <main className="max-w-4xl mx-auto px-4 py-12 text-gray-800 space-y-5">
      <Link href="/" className="text-sm text-pink-600 hover:underline">← Back to Klyra</Link>
      <h1 className="text-3xl font-bold">5-Day Replacement & Refund Policy</h1>
      <p className="text-gray-700 leading-relaxed">
        Klyra par aapki satisfaction hamari priority hai. Agar aapko damaged, defective, ya galat size/product milta hai, toh aap delivery ke <strong>5 days ke andar</strong> replacement request kar sakte hain.
      </p>

      <div className="space-y-4 text-sm text-gray-700">
        <section>
          <h2 className="text-base font-semibold text-gray-900 mb-1">1. Replacement Eligibility</h2>
          <ul className="list-disc list-inside space-y-1">
            <li>Request delivery date se 5 din ke andar raise honi chahiye.</li>
            <li>Product unused hona chahiye, original tags aur packaging intact honi chahiye.</li>
            <li>Damaged/wrong item ke case mein unboxing video ya clear photo share karna helpful hoga.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-base font-semibold text-gray-900 mb-1">2. Refund Process</h2>
          <p>
            Agar replacement stock mein available na ho, toh verification ke baad refund 5–7 working days mein aapke original payment method (ya COD orders ke liye UPI/Bank account) mein process kar diya jayega.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-gray-900 mb-1">3. Request Kaise Karein?</h2>
          <p>
            Apna Order Number aur issue likh kar hume email karein{" "}
            <a href="mailto:johnrepper624@gmail.com" className="text-pink-600 hover:underline">johnrepper624@gmail.com</a>{" "}
            ya WhatsApp karein{" "}
            <a href="https://wa.me/917738353426" target="_blank" rel="noopener noreferrer" className="text-pink-600 hover:underline">+91 7738353426</a>.
          </p>
        </section>
      </div>
    </main>
  );
}