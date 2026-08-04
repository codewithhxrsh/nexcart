'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import AiAssistantWidget from '../../components/AiAssistantWidget';
import { formatPrice } from '../../lib/utils';
import { Heart, ShoppingCart, Trash2, Sparkles } from 'lucide-react';
import { useWishlistStore } from '../../store/useWishlistStore';
import { useCartStore } from '../../store/useCartStore';

export default function WishlistPage() {
  const [isAiOpen, setIsAiOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const { items: wishlistItems, removeItem } = useWishlistStore();
  const addItemToCart = useCartStore((state) => state.addItem);

  const itemsToRender = mounted ? wishlistItems : [];

  const handleMoveToCart = (product: any) => {
    addItemToCart(product, 1);
    removeItem(product.id);
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <Navbar onOpenAiAssistant={() => setIsAiOpen(true)} />
      <AiAssistantWidget isOpen={isAiOpen} onClose={() => setIsAiOpen(false)} />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white mb-8 flex items-center gap-3">
          <Heart className="w-7 h-7 text-rose-500 fill-rose-500" />
          My Wishlist ({itemsToRender.length} items)
        </h1>

        {itemsToRender.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {itemsToRender.map((prod) => (
              <div
                key={prod.id}
                className="group relative rounded-2xl glass-card border border-surface-border overflow-hidden flex flex-col transition-all duration-300"
              >
                <div className="relative aspect-square w-full overflow-hidden bg-slate-900/60">
                  <Image
                    src={prod.images[0]}
                    alt={prod.title}
                    fill
                    className="object-cover"
                  />
                  <button
                    onClick={() => removeItem(prod.id)}
                    className="absolute top-3 right-3 p-2 rounded-full glass-panel text-slate-400 hover:text-rose-400 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] font-semibold text-brand-500 uppercase">{prod.brand}</span>
                    <h3 className="text-sm font-semibold text-white truncate">{prod.title}</h3>
                    <div className="text-sm font-bold text-white mt-1">
                      {formatPrice(prod.discountPrice || prod.price)}
                    </div>
                  </div>

                  <button
                    onClick={() => handleMoveToCart(prod)}
                    className="mt-4 w-full py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold text-xs transition flex items-center justify-center gap-2 shadow-lg shadow-brand-500/20"
                  >
                    <ShoppingCart className="w-4 h-4" /> Move to Shopping Cart
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-20 text-center glass-panel rounded-3xl p-8 border border-white/5">
            <Heart className="w-12 h-12 text-slate-600 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-white">Your Wishlist is Empty</h3>
            <p className="text-xs text-slate-400 mt-1 mb-6">
              Save items you love by tapping the heart icon on any product card.
            </p>
            <Link
              href="/products"
              className="px-5 py-2.5 rounded-xl bg-brand-600 text-white text-xs font-semibold hover:bg-brand-500 transition inline-block"
            >
              Discover Products
            </Link>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
