import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300 mt-16 border-t border-gray-800">
      <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-2 sm:grid-cols-4 gap-8 text-sm">
        <div>
          <h3 className="text-xl font-extrabold text-pink-500">
            Sajni<span className="text-white">Mart</span>
          </h3>
          <p className="text-xs text-gray-400 mt-2 leading-relaxed">
            Fashion, Beauty, Jewellery & Footwear — Ek Hi Jagah. Trusted delivery across India.
          </p>
        </div>

        <div>
          <h4 className="font-semibold text-white mb-3 text-xs uppercase tracking-wider">Shop</h4>
          <ul className="space-y-2 text-xs text-gray-400">
            <li><Link href="/" className="hover:text-pink-400">All Products</Link></li>
            <li><Link href="/cart" className="hover:text-pink-400">Shopping Cart</Link></li>
            <li><Link href="/wishlist" className="hover:text-pink-400">Wishlist</Link></li>
            <li><Link href="/orders" className="hover:text-pink-400">Track Order</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold text-white mb-3 text-xs uppercase tracking-wider">Portals</h4>
          <ul className="space-y-2 text-xs text-gray-400">
            <li><Link href="/login" className="hover:text-pink-400">Customer / Staff Login</Link></li>
            <li><Link href="/admin" className="hover:text-pink-400">Admin Panel</Link></li>
            <li><Link href="/delivery" className="hover:text-pink-400">Delivery Panel</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold text-white mb-3 text-xs uppercase tracking-wider">Support</h4>
          <ul className="space-y-2 text-xs text-gray-400">
            <li>Email: support@sajnimart.com</li>
            <li>Easy 7-day returns</li>
            <li>100% genuine products</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-gray-800 py-4 text-center text-xs text-gray-500">
        © 2026 SajniMart. All rights reserved.
      </div>
    </footer>
  );
}