import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300 mt-12">
      <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-2 sm:grid-cols-4 gap-6 text-xs">
        <div className="col-span-2 sm:col-span-1 space-y-2">
          <p className="text-xl font-extrabold text-white">
            Klyra<span className="text-pink-500">.</span>
          </p>
          <p className="text-gray-400 leading-relaxed">
            Fashion, beauty, skincare & footwear curated for India. 5-day easy replacement & COD available.
          </p>
        </div>
        <div className="space-y-2">
          <p className="font-bold text-white uppercase tracking-wide">Company</p>
          <ul className="space-y-1.5">
            <li><Link href="/about" className="hover:text-white">About Us</Link></li>
            <li><Link href="/contact" className="hover:text-white">Contact Us</Link></li>
            <li><Link href="/support" className="hover:text-white">Customer Support</Link></li>
          </ul>
        </div>
        <div className="space-y-2">
          <p className="font-bold text-white uppercase tracking-wide">Policies</p>
          <ul className="space-y-1.5">
            <li><Link href="/shipping-policy" className="hover:text-white">Shipping Policy</Link></li>
            <li><Link href="/return-refund-policy" className="hover:text-white">Return & Refund Policy</Link></li>
            <li><Link href="/privacy-policy" className="hover:text-white">Privacy Policy</Link></li>
            <li><Link href="/terms" className="hover:text-white">Terms & Conditions</Link></li>
          </ul>
        </div>
        <div className="space-y-2">
          <p className="font-bold text-white uppercase tracking-wide">Quick Links</p>
          <ul className="space-y-1.5">
            <li><Link href="/orders" className="hover:text-white">Track Order</Link></li>
            <li><Link href="/account" className="hover:text-white">My Account</Link></li>
            <li><Link href="/cart" className="hover:text-white">Shopping Cart</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-gray-800 py-4 text-center text-[11px] text-gray-500">
        © {new Date().getFullYear()} Klyra. All rights reserved.
      </div>
    </footer>
  );
}