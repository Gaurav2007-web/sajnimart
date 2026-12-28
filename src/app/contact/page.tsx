import Link from "next/link";

export default function ContactPage() {
  return (
    <main className="max-w-4xl mx-auto px-4 py-12 text-gray-800">
      <Link href="/" className="text-sm text-pink-600 hover:underline">← Back to Klyra</Link>
      <h1 className="text-3xl font-bold mt-4 mb-6">Contact Us</h1>
      <p className="text-gray-600 mb-8">
        Kisi bhi order, replacement, ya product se jude sawal ke liye humse seedha sampark karein.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-gray-200 rounded-lg p-6 space-y-4">
          <div>
            <h2 className="font-semibold text-gray-900">Business Name</h2>
            <p className="text-sm text-gray-600">Klyra</p>
          </div>
          <div>
            <h2 className="font-semibold text-gray-900">Email Support</h2>
            <a href="mailto:johnrepper624@gmail.com" className="text-sm text-pink-600 hover:underline">
              johnrepper624@gmail.com
            </a>
          </div>
          <div>
            <h2 className="font-semibold text-gray-900">Phone / WhatsApp</h2>
            <a href="https://wa.me/917738353426" target="_blank" rel="noopener noreferrer" className="text-sm text-pink-600 hover:underline">
              +91 7738353426
            </a>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-6 space-y-4">
          <div>
            <h2 className="font-semibold text-gray-900">Address</h2>
            <p className="text-sm text-gray-600 leading-relaxed">
              Majhgawn Kalan, Jalalpur,<br />
              Jaunpur, Uttar Pradesh - 222146,<br />
              India
            </p>
          </div>
          <div>
            <h2 className="font-semibold text-gray-900">Support Hours</h2>
            <p className="text-sm text-gray-600">Monday – Saturday: 10:00 AM to 7:00 PM IST</p>
          </div>
        </div>
      </div>
    </main>
  );
}