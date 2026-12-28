import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300 mt-16 border-t border-gray-800">
      <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-2 sm:grid-cols-4 gap-8 text-sm">
        <div>
          <h3 className="text-xl font-extrabold text-pink-500">
            Kly<span className="text-white">ra</span>
          </h3>
          <p className="text-xs text-gray-400 mt-2 leading-relaxed">
            Fashion, Beauty, Jewellery & Footwear — Ek Hi Jagah. Trusted delivery across India.
          </p>
          <p className="text-xs text-gray-500 mt-3 leading-relaxed">
            Majhgawn Kalan, Jalalpur,<br />
            Jaunpur, Uttar Pradesh - 222146
          </p>
        </div>

        <div>
          <h4 className="font-semibold text-white mb-3 text-xs uppercase tracking-wider">Shop & Info</h4>
          <ul className="space-y-2 text-xs text-gray-400">
            <li><Link href="/" className="hover:text-pink-400">All Products</Link></li>
            <li><Link href="/about" className="hover:text-pink-400">About Us</Link></li>
            <li><Link href="/contact" className="hover:text-pink-400">Contact Us</Link></li>
            <li><Link href="/orders" className="hover:text-pink-400">Track Order</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold text-white mb-3 text-xs uppercase tracking-wider">Policies</h4>
          <ul className="space-y-2 text-xs text-gray-400">
            <li><Link href="/refund-return" className="hover:text-pink-400">5-Day Replacement & Refund</Link></li>
            <li><Link href="/shipping" className="hover:text-pink-400">Shipping Policy</Link></li>
            <li><Link href="/privacy" className="hover:text-pink-400">Privacy Policy</Link></li>
            <li><Link href="/terms" className="hover:text-pink-400">Terms & Conditions</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold text-white mb-3 text-xs uppercase tracking-wider">Support</h4>
          <ul className="space-y-2 text-xs text-gray-400">
            <li>Email: <a href="mailto:johnrepper624@gmail.com" className="hover:text-pink-400">johnrepper624@gmail.com</a></li>
            <li>Phone / WA: <a href="https://wa.me/917738353426" target="_blank" rel="noopener noreferrer" className="hover:text-pink-400">+91 7738353426</a></li>
            <li><Link href="/login" className="hover:text-pink-400">Customer / Staff Login</Link></li>
            <li><Link href="/admin" className="hover:text-pink-400">Admin Panel</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-gray-800 py-4 text-center text-xs text-gray-500">
        © {new Date().getFullYear()} Klyra. All rights reserved.
      </div>
    </footer>
  );
}