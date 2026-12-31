import Footer from "@/components/Footer";
import type { Metadata } from "next";
import "./globals.css";
import { CartProvider } from "@/components/CartContext";
import { WishlistProvider } from "@/components/WishlistContext";

export const metadata: Metadata = {
  title: "Klyra — Fashion, Beauty, Jewellery & Footwear Online Store",
  description: "Shop Ethnic Wear, Western Wear, Jewellery, Skincare & Footwear at Klyra",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased bg-gray-50 text-gray-900">
        <CartProvider>
          <WishlistProvider>{children}
        <Footer /></WishlistProvider>
        </CartProvider>
      </body>
    </html>
  );
}