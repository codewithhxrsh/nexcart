'use client';

import { useState } from 'react';
import { Product } from '../types';
import { useCouponStore } from '../store/useCouponStore';
import { useCartStore } from '../store/useCartStore';
import { formatPrice } from '../lib/utils';
import { X, Sparkles, Send, Zap, CheckCircle2, Bot, ArrowRight } from 'lucide-react';

interface AiBargainModalProps {
  product: Product;
  isOpen: boolean;
  onClose: () => void;
}

interface ChatTurn {
  sender: 'ai' | 'user';
  text: string;
}

export default function AiBargainModal({ product, isOpen, onClose }: AiBargainModalProps) {
  const { addCoupon } = useCouponStore();
  const { applyCouponFromDb } = useCartStore();

  const originalPrice = product.discountPrice || product.price;
  const maxDiscountPercent = 20;
  const minAllowedPrice = Math.round(originalPrice * (1 - maxDiscountPercent / 100));

  const [messages, setMessages] = useState<ChatTurn[]>([
    {
      sender: 'ai',
      text: `Greetings! I am the NexCart AI Price Bargain Manager for "${product.title}". The list price is ${formatPrice(originalPrice)}. Make me your best offer!`,
    },
  ]);
  const [offerInput, setOfferInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [agreedCode, setAgreedCode] = useState<string | null>(null);
  const [agreedDiscount, setAgreedDiscount] = useState<number | null>(null);

  if (!isOpen) return null;

  const handleSendOffer = async () => {
    if (!offerInput.trim() || agreedCode) return;

    const userOfferText = offerInput.trim();
    const numericMatch = userOfferText.match(/\$?(\d+)/);
    const offerValue = numericMatch ? parseInt(numericMatch[1], 10) : null;

    setMessages((prev) => [...prev, { sender: 'user', text: userOfferText }]);
    setOfferInput('');
    setIsTyping(true);

    setTimeout(async () => {
      setIsTyping(false);

      if (!offerValue) {
        setMessages((prev) => [
          ...prev,
          {
            sender: 'ai',
            text: `Please state a specific dollar offer (e.g., "$${Math.round(originalPrice * 0.85)}"). Current price is ${formatPrice(originalPrice)}.`,
          },
        ]);
        return;
      }

      if (offerValue >= originalPrice) {
        setMessages((prev) => [
          ...prev,
          {
            sender: 'ai',
            text: `That's generous! The current price is ${formatPrice(originalPrice)}, so you can buy it immediately at full price!`,
          },
        ]);
        return;
      }

      if (offerValue >= minAllowedPrice) {
        const discountPct = Math.min(
          maxDiscountPercent,
          Math.round(((originalPrice - offerValue) / originalPrice) * 100)
        );
        const generatedCode = `BARGAIN-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;

        await addCoupon(generatedCode, discountPct);
        await applyCouponFromDb(generatedCode);

        setAgreedCode(generatedCode);
        setAgreedDiscount(discountPct);

        setMessages((prev) => [
          ...prev,
          {
            sender: 'ai',
            text: `DEAL AGREED! 🎉 I accept your offer of ${formatPrice(offerValue)} (${discountPct}% OFF)! I have generated your exclusive promo voucher "${generatedCode}" and applied it to your cart!`,
          },
        ]);
      } else {
        const counterOffer = Math.round(originalPrice * 0.85);
        setMessages((prev) => [
          ...prev,
          {
            sender: 'ai',
            text: `${formatPrice(offerValue)} is below my bottom-line margin. How about we compromise at ${formatPrice(counterOffer)} (${15}% OFF)?`,
          },
        ]);
      }
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-lg glass-panel border border-white/20 rounded-3xl p-6 shadow-2xl space-y-4 bg-slate-900/95 flex flex-col h-[520px]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-brand-600 via-accent-violet to-accent-cyan flex items-center justify-center shadow-lg shadow-brand-500/25">
              <Zap className="w-5 h-5 text-accent-cyan" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-white tracking-tight flex items-center gap-2">
                AI Price Negotiator <Sparkles className="w-3.5 h-3.5 text-accent-cyan" />
              </h3>
              <p className="text-[11px] text-slate-400">Bargain directly for an exclusive dynamic discount</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-white glass-card rounded-xl transition">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Product Callout Card */}
        <div className="p-3 rounded-2xl glass-card border border-white/10 flex items-center justify-between text-xs shrink-0">
          <div>
            <p className="font-bold text-white truncate max-w-[240px]">{product.title}</p>
            <p className="text-[10px] text-slate-400">List Price: <span className="font-bold text-white">{formatPrice(originalPrice)}</span></p>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-brand-500/20 text-brand-300 text-[10px] font-bold border border-brand-500/30">
            Max 20% Off
          </span>
        </div>

        {/* Chat Stream */}
        <div className="flex-1 overflow-y-auto space-y-3 p-2 text-xs">
          {messages.map((m, idx) => (
            <div key={idx} className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}>
              <div
                className={`p-3 rounded-2xl max-w-[85%] leading-relaxed ${
                  m.sender === 'user'
                    ? 'bg-brand-600 text-white rounded-br-none'
                    : 'glass-card border border-white/10 text-slate-200 rounded-bl-none'
                }`}
              >
                {m.text}
              </div>
            </div>
          ))}
          {isTyping && (
            <div className="flex items-center gap-2 text-[11px] text-accent-cyan font-semibold glass-card p-2.5 rounded-xl w-fit">
              <Bot className="w-4 h-4 animate-spin" /> AI Negotiator is considering your offer...
            </div>
          )}
        </div>

        {/* Deal Agreed Callout or Input Form */}
        {agreedCode ? (
          <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs space-y-2 text-center shrink-0">
            <div className="flex items-center justify-center gap-2 font-bold text-sm">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" /> Voucher Applied: {agreedCode} ({agreedDiscount}% OFF)
            </div>
            <button
              onClick={onClose}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 text-white font-bold text-xs shadow-lg transition flex items-center justify-center gap-1.5"
            >
              Continue to Shopping Cart <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="shrink-0 flex items-center gap-2 pt-2 border-t border-white/10">
            <input
              type="text"
              value={offerInput}
              onChange={(e) => setOfferInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendOffer()}
              placeholder={`Make an offer e.g. "$${Math.round(originalPrice * 0.85)}"`}
              className="flex-1 px-3 py-2.5 rounded-xl glass-card text-xs text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-brand-500 border border-white/10"
            />
            <button
              onClick={handleSendOffer}
              disabled={!offerInput.trim() || isTyping}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-brand-600 to-accent-violet text-white font-bold text-xs shadow-lg hover:shadow-glow-brand disabled:opacity-40 transition flex items-center gap-1.5"
            >
              Offer <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
