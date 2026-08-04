'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import AiAssistantWidget from '../../components/AiAssistantWidget';
import { MOCK_PRODUCTS } from '../../data/mockData';
import { formatPrice } from '../../lib/utils';
import { ShoppingBag, Trash2, ArrowRight, ShieldCheck } from 'lucide-react';
import { useCartStore } from '../../store/useCartStore';

export default function CartPage() {
  const [mounted, setMounted] = useState(false);
  const [couponInput, setCouponInput] = useState('');
  const [isAiOpen, setIsAiOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const { items, removeItem, updateQuantity, applyCouponFromDb, discountPercent, getSubtotal, getTotal } = useCartStore();

  const cartItems = mounted ? items : [{ product: MOCK_PRODUCTS[0], quantity: 1 }];

  const subtotal = mounted ? getSubtotal() : (MOCK_PRODUCTS[0].discountPrice || MOCK_PRODUCTS[0].price);
  const discountAmount = (subtotal * discountPercent) / 100;
  const shipping = subtotal > 150 ? 0 : 15;
  const total = subtotal - discountAmount + shipping;

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) {
      alert('Please enter a promo coupon code.');
      return;
    }
    const result = await applyCouponFromDb(couponInput);
    if (result.ok) {
      alert(`Promo code "${couponInput.trim().toUpperCase()}" applied successfully! ${result.percent}% discount added.`);
    } else {
      alert(result.error || 'Invalid promo code!');
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <Navbar onOpenAiAssistant={() => setIsAiOpen(true)} />
      <AiAssistantWidget isOpen={isAiOpen} onClose={() => setIsAiOpen(false)} />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white mb-8 flex items-center gap-3">
          <ShoppingBag className="w-7 h-7 text-brand-500" />
          Shopping Cart ({cartItems.length} items)
        </h1>

        {cartItems.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Items List */}
            <div className="lg:col-span-2 space-y-4">
              {cartItems.map((item) => (
                <div
                  key={item.product.id}
                  className="p-4 rounded-2xl glass-panel border border-surface-border flex items-center gap-4 transition hover:border-white/20"
                >
                  <div className="relative w-20 h-20 rounded-xl overflow-hidden glass-card shrink-0 bg-slate-900">
                    <Image src={item.product.images[0]} alt={item.product.title} fill className="object-cover" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] font-semibold text-brand-500 uppercase">{item.product.brand}</span>
                    <h3 className="text-sm font-semibold text-white truncate">{item.product.title}</h3>
                    <div className="text-xs text-accent-cyan font-bold mt-1">
                      {formatPrice(item.product.discountPrice || item.product.price)}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 rounded-lg glass-card px-2 py-1 border border-white/10">
                    <button
                      onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                      className="px-2 text-slate-400 hover:text-white font-bold text-xs"
                    >
                      -
                    </button>
                    <span className="text-xs font-bold text-white px-1">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                      className="px-2 text-slate-400 hover:text-white font-bold text-xs"
                    >
                      +
                    </button>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-sm font-extrabold text-white">
                      {formatPrice((item.product.discountPrice || item.product.price) * item.quantity)}
                    </div>
                    <button
                      onClick={() => removeItem(item.product.id)}
                      className="mt-1 text-slate-500 hover:text-rose-400 p-1 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Summary Sidebar */}
            <div className="lg:col-span-1">
              <div className="p-6 rounded-3xl glass-panel border border-surface-border sticky top-24 space-y-6">
                <h3 className="text-base font-bold text-white border-b border-white/10 pb-4">
                  Order Summary
                </h3>

                <div className="space-y-3 text-xs">
                  <div className="flex justify-between text-slate-300">
                    <span>Subtotal</span>
                    <span className="font-semibold text-white">{formatPrice(subtotal)}</span>
                  </div>

                  {discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-400">
                      <span>Discount (10%)</span>
                      <span>-{formatPrice(discountAmount)}</span>
                    </div>
                  )}

                  <div className="flex justify-between text-slate-300">
                    <span>Shipping</span>
                    <span className="font-semibold text-white">
                      {shipping === 0 ? <span className="text-emerald-400 font-bold">FREE</span> : formatPrice(shipping)}
                    </span>
                  </div>

                  <div className="pt-3 border-t border-white/10 flex justify-between text-sm font-extrabold text-white">
                    <span>Total Amount</span>
                    <span className="text-accent-cyan text-base">{formatPrice(total)}</span>
                  </div>
                </div>

                {/* Coupon Input */}
                <div className="pt-2">
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">Promo Coupon</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Use NEXAI10"
                      className="flex-1 px-3 py-2 rounded-xl glass-card text-xs text-white uppercase border border-white/10"
                    />
                    <button
                      onClick={handleApplyCoupon}
                      className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold"
                    >
                      Apply
                    </button>
                  </div>
                </div>

                <Link
                  href="/checkout"
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-brand-600 to-accent-violet text-white font-bold text-xs shadow-xl shadow-brand-500/30 hover:opacity-90 transition flex items-center justify-center gap-2"
                >
                  Proceed to Checkout <ArrowRight className="w-4 h-4" />
                </Link>

                <div className="text-[10px] text-slate-500 text-center flex items-center justify-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  Encrypted Stripe SSL Payment Verification
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="py-20 text-center glass-panel rounded-3xl p-8 border border-white/5">
            <ShoppingBag className="w-12 h-12 text-slate-600 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-white">Your Shopping Cart is Empty</h3>
            <p className="text-xs text-slate-400 mt-1 mb-6">
              Looks like you haven&apos;t added any items to your cart yet.
            </p>
            <Link
              href="/products"
              className="px-5 py-2.5 rounded-xl bg-brand-600 text-white text-xs font-semibold hover:bg-brand-500 transition inline-block"
            >
              Start Shopping Now
            </Link>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
