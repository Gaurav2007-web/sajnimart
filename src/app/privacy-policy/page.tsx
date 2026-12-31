import Link from "next/link";

export default function Page() {
  return (
    <main className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-3xl mx-auto bg-white border border-gray-200 rounded-xl p-6 sm:p-8 space-y-4">
        <Link href="/" className="text-xs font-semibold text-pink-600 hover:underline">
          ← Back to Klyra Home
        </Link>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">Privacy Policy</h1>
        <div className="text-sm text-gray-700 leading-relaxed space-y-3">
          <p>At <strong>Klyra</strong>, we respect your privacy. We collect only the information required to process and deliver your orders (name, phone number, email, and delivery address).</p>
<ul className="list-disc pl-5 space-y-1 mt-2">
  <li>We do not sell your personal information to third parties.</li>
  <li>Passwords are securely hashed, and sessions use HTTP-only cookies.</li>
  <li>You can request account or data updates anytime via our Contact page.</li>
</ul>
        </div>
      </div>
    </main>
  );
}