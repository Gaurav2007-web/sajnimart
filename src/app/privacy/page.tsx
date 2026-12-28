import Link from "next/link";

export default function PrivacyPage() {
  return (
    <main className="max-w-4xl mx-auto px-4 py-12 text-gray-800 space-y-5">
      <Link href="/" className="text-sm text-pink-600 hover:underline">← Back to Klyra</Link>
      <h1 className="text-3xl font-bold">Privacy Policy</h1>
      <p className="text-sm text-gray-700 leading-relaxed">
        Klyra par aapki privacy hamare liye important hai. Hum sirf wahi information collect karte hain jo aapke order ko process, deliver, aur support dene ke liye zaroori hai.
      </p>
      <div className="space-y-4 text-sm text-gray-700 leading-relaxed">
        <section>
          <h2 className="text-base font-semibold text-gray-900 mb-1">Information We Collect</h2>
          <p>Naam, email address, mobile number, delivery address, aur order history.</p>
        </section>
        <section>
          <h2 className="text-base font-semibold text-gray-900 mb-1">How We Use It</h2>
          <p>Order confirmation, shipping updates, customer support, aur account security (OTP verification). Hum aapka personal data kisi third-party advertiser ko sell nahi karte.</p>
        </section>
        <section>
          <h2 className="text-base font-semibold text-gray-900 mb-1">Contact</h2>
          <p>
            Privacy concerns ke liye hume email karein:{" "}
            <a href="mailto:johnrepper624@gmail.com" className="text-pink-600 hover:underline">johnrepper624@gmail.com</a>.
          </p>
        </section>
      </div>
    </main>
  );
}