"use client";

import { createContext, useContext, useEffect, useState } from "react";

export type WishlistItem = {
  id: string;
  title: string;
  slug: string;
  image: string;
  price: number;
  mrp: number;
  brand: string;
};

type WishlistContextType = {
  items: WishlistItem[];
  toggleWishlist: (item: WishlistItem) => void;
  isWishlisted: (id: string) => boolean;
  removeFromWishlist: (id: string) => void;
};

const WishlistContext = createContext<WishlistContextType | null>(null);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("sajnimart_wishlist");
      if (saved) setItems(JSON.parse(saved));
    } catch {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) {
      localStorage.setItem("sajnimart_wishlist", JSON.stringify(items));
    }
  }, [items, loaded]);

  const toggleWishlist = (newItem: WishlistItem) => {
    setItems((prev) => {
      const exists = prev.some((i) => i.id === newItem.id);
      if (exists) return prev.filter((i) => i.id !== newItem.id);
      return [newItem, ...prev];
    });
  };

  const isWishlisted = (id: string) => items.some((i) => i.id === id);

  const removeFromWishlist = (id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  return (
    <WishlistContext.Provider
      value={{ items, toggleWishlist, isWishlisted, removeFromWishlist }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used inside WishlistProvider");
  return ctx;
}