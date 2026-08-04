'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import AiAssistantWidget from '../../components/AiAssistantWidget';
import MagneticButton from '../../components/animations/MagneticButton';
import { formatPrice } from '../../lib/utils';
import { useCartStore } from '../../store/useCartStore';
import { useAuthStore } from '../../store/useAuthStore';
import { useOrderStore } from '../../store/useOrderStore';
import {
  Truck, ShieldCheck, Lock, CheckCircle2, ArrowRight, ArrowLeft, User, Mail,
  MapPin, Building2, Globe, Loader2, Tag, Sparkles, ShoppingBag, X, CreditCard,
} from 'lucide-react';

const STEPS = ['Shipping', 'Delivery', 'Payment'];

export default function CheckoutPage() {
  const router = useRouter();
  const [isAiOpen, setIsAiOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [step, setStep] = useState(0);
  const [placing, setPlacing] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [couponInput, setCouponInput] = useState('');
  const [couponMsg, setCouponMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const user = useAuthStore((s) => s.user);
  const cart = useCartStore();
  const placeOrder = useOrderStore((s) => s.placeOrder);

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    address: '',
    city: '',
    postalCode: '',
    country: '',
  });
  const [shippingMethod, setShippingMethod] = useState<'standard' | 'express'>('standard');

  useEffect(() => {
    setMounted(true);
    if (user?.email) setFormData((f) => ({ ...f, fullName: user.name, email: user.email }));
  }, [user?.email, user?.name]);

  useEffect(() => {
    if (mounted && user && cart.items.length === 0 && !isSubmitted && !placing) {
      router.push('/products');
    }
  }, [mounted, user, cart.items.length, isSubmitted, placing, router]);

  const subtotal = mounted ? cart.getSubtotal() : 0;
  const discountAmount = (subtotal * cart.discountPercent) / 100;
  const shippingFee = shippingMethod === 'express' ? 15 : subtotal > 150 ? 0 : 10;
  const finalTotal = subtotal - discountAmount + shippingFee;

  const addressValid = useMemo(
    () =>
      formData.fullName.trim() &&
      formData.email.trim() &&
      formData.address.trim() &&
      formData.city.trim() &&
      formData.postalCode.trim() &&
      formData.country.trim(),
    [formData]
  );

  const handleApplyCoupon = async () => {
    const result = await cart.applyCouponFromDb(couponInput);
    setCouponMsg(result.ok
      ? { ok: true, text: `Coupon applied — ${result.percent}% off` }
      : { ok: false, text: result.error ?? 'Invalid coupon' });
  };

  const handlePlaceOrder = async () => {
    if (!user || !mounted) return;
    setPlacing(true);
    const result = await placeOrder({
      ...formData,
      shippingMethod,
      items: cart.items.map((i) => ({ product: i.product, quantity: i.quantity })),
      subtotal,
      discount: discountAmount,
      shipping: shippingFee,
      total: finalTotal,
    });
    if (result.error) {
      setPlacing(false);
      setCouponMsg({ ok: false, text: result.error });
      return;
    }
    setIsSubmitted(true);
    setPlacing(false);
    cart.clearCart();
    router.push(`/orders/success?orderId=${result.order?.id}`);
  };

  const inputCls =
    'w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-brand-500/60 focus:ring-2 focus:ring-brand-500/20 transition-all';

  return (
    <div className="noise relative min-h-screen bg-background flex flex-col">
      <Navbar onOpenAiAssistant={() => setIsAiOpen(true)} />
      <AiAssistantWidget isOpen={isAiOpen} onClose={() => setIsAiOpen(false)} />

      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
        <Link href="/cart" className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors mb-6">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to cart
        </Link>

        <div className="flex items-center gap-3 mb-8">
          <div className="w-11 h-11 rounded-2xl bg-brand-500/15 border border-brand-500/25 flex items-center justify-center">
            <CreditCard className="w-5 h-5 text-brand-300" />
          </div>
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
              Secure <span className="font-serifAccent italic text-slate-300">checkout</span>
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">One step away from your new gear</p>
          </div>
        </div>

        {/* Auth gate */}
        {mounted && !user ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative max-w-md mx-auto rounded-[2rem] glass-panel border border-white/10 p-8 text-center"
          >
            <div className="w-16 h-16 mx-auto rounded-3xl bg-brand-500/15 border border-brand-500/25 flex items-center justify-center mb-5">
              <User className="w-8 h-8 text-brand-300" />
            </div>
            <h2 className="font-display text-xl font-bold text-white">
              Sign in to <span className="font-serifAccent italic">check out</span>
            </h2>
            <p className="text-xs text-slate-400 mt-2 leading-relaxed">
              Your order is linked to your account so you can track it, revisit it, and
              download receipts anytime.
            </p>
            <div className="mt-6 flex flex-col gap-3">
              <Link href="/login" className="px-6 py-3 rounded-2xl bg-gradient-to-r from-brand-600 to-accent-violet text-white font-display font-semibold text-sm shadow-glow-brand text-center">
                Sign In
              </Link>
              <Link href="/signup" className="px-6 py-3 rounded-2xl glass-panel border border-white/15 text-sm font-semibold text-slate-200 hover:text-white text-center transition-colors">
                Create an account
              </Link>
            </div>
          </motion.div>
        ) : (
          <>
            {/* Stepper */}
            <div className="flex items-center gap-2 sm:gap-3 mb-8">
              {STEPS.map((label, i) => (
                <div key={label} className="flex items-center gap-2 sm:gap-3">
                  <button
                    onClick={() => i < step && setStep(i)}
                    className={`flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[11px] font-bold transition-all ${
                      i === step
                        ? 'bg-gradient-to-r from-brand-600 to-accent-violet text-white shadow-glow-brand'
                        : i < step
                        ? 'glass-panel text-emerald-400 border border-emerald-500/30'
                        : 'glass-panel text-slate-500 border border-white/10'
                    }`}
                  >
                    {i < step ? <CheckCircle2 className="w-3.5 h-3.5" /> : <span className="w-4 h-4 rounded-full bg-white/10 flex items-center justify-center text-[9px]">{i + 1}</span>}
                    <span className="hidden sm:inline">{label}</span>
                  </button>
                  {i < STEPS.length - 1 && (
                    <span className={`w-6 sm:w-12 h-px ${i < step ? 'bg-emerald-500/50' : 'bg-white/10'}`} />
                  )}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-[1fr_22rem] gap-8 items-start">
              {/* Left: steps */}
              <div className="space-y-6">
                {step === 0 && (
                  <motion.div
                    key="address"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25 }}
                    className="p-6 rounded-3xl glass-panel border border-white/10"
                  >
                    <h3 className="font-display text-base font-bold text-white flex items-center gap-2 mb-5">
                      <span className="w-6 h-6 rounded-lg bg-brand-600 text-white flex items-center justify-center text-[11px]">1</span>
                      Shipping Address
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      <div>
                        <label className="block text-slate-300 font-medium mb-1.5">Full Name</label>
                        <div className="relative">
                          <input type="text" required value={formData.fullName} onChange={(e) => setFormData({ ...formData, fullName: e.target.value })} placeholder="Alex Mercer" className={inputCls} />
                          <User className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                        </div>
                      </div>
                      <div>
                        <label className="block text-slate-300 font-medium mb-1.5">Email Address</label>
                        <div className="relative">
                          <input type="email" required value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} placeholder="alex@example.com" className={inputCls} />
                          <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                        </div>
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-slate-300 font-medium mb-1.5">Street Address</label>
                        <div className="relative">
                          <input type="text" required value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })} placeholder="123 Tech Way" className={inputCls} />
                          <MapPin className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                        </div>
                      </div>
                      <div>
                        <label className="block text-slate-300 font-medium mb-1.5">City</label>
                        <div className="relative">
                          <input type="text" required value={formData.city} onChange={(e) => setFormData({ ...formData, city: e.target.value })} placeholder="San Francisco" className={inputCls} />
                          <Building2 className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                        </div>
                      </div>
                      <div>
                        <label className="block text-slate-300 font-medium mb-1.5">Postal Code</label>
                        <input type="text" required value={formData.postalCode} onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })} placeholder="94107" className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-brand-500/60 focus:ring-2 focus:ring-brand-500/20 transition-all" />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-slate-300 font-medium mb-1.5">Country</label>
                        <div className="relative">
                          <input type="text" required value={formData.country} onChange={(e) => setFormData({ ...formData, country: e.target.value })} placeholder="United States" className={inputCls} />
                          <Globe className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                        </div>
                      </div>
                    </div>
                    <div className="mt-6 flex justify-end">
                      <button
                        onClick={() => addressValid && setStep(1)}
                        className={`px-6 py-3 rounded-2xl font-display font-semibold text-sm flex items-center gap-2 transition-all ${
                          addressValid
                            ? 'bg-gradient-to-r from-brand-600 to-accent-violet text-white shadow-glow-brand hover:scale-[1.02] active:scale-[0.98]'
                            : 'bg-white/5 text-slate-500 cursor-not-allowed border border-white/10'
                        }`}
                      >
                        Continue to Delivery <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                )}

                {step === 1 && (
                  <motion.div
                    key="shipping"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25 }}
                    className="p-6 rounded-3xl glass-panel border border-white/10"
                  >
                    <h3 className="font-display text-base font-bold text-white flex items-center gap-2 mb-5">
                      <span className="w-6 h-6 rounded-lg bg-brand-600 text-white flex items-center justify-center text-[11px]">2</span>
                      Delivery Option
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      {([
                        { key: 'standard', icon: <Truck className="w-5 h-5 text-brand-400" />, title: 'Standard Delivery', sub: '3 - 5 business days', price: subtotal > 150 ? 'FREE' : '$10.00', free: subtotal > 150 },
                        { key: 'express', icon: <Truck className="w-5 h-5 text-accent-cyan" />, title: 'Express Delivery', sub: 'Next business day', price: '$15.00', free: false },
                      ] as const).map((opt) => (
                        <button
                          key={opt.key}
                          onClick={() => setShippingMethod(opt.key)}
                          className={`group relative p-5 rounded-2xl glass-panel border text-left transition-all duration-300 hover:-translate-y-0.5 ${
                            shippingMethod === opt.key
                              ? 'border-brand-500/60 bg-brand-500/10 shadow-glow-brand'
                              : 'border-white/10 hover:border-white/25'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              {opt.icon}
                              <div>
                                <div className="font-bold text-white">{opt.title}</div>
                                <div className="text-slate-400 text-[11px] mt-0.5">{opt.sub}</div>
                              </div>
                            </div>
                            <span className={`font-bold ${opt.free ? 'text-emerald-400' : 'text-white'}`}>{opt.price}</span>
                          </div>
                          {shippingMethod === opt.key && (
                            <span className="absolute top-3 right-3 w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center">
                              <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                    <div className="mt-6 flex justify-between">
                      <button onClick={() => setStep(0)} className="px-5 py-3 rounded-2xl glass-panel border border-white/15 text-sm font-semibold text-slate-300 hover:text-white transition-colors flex items-center gap-2">
                        <ArrowLeft className="w-4 h-4" /> Back
                      </button>
                      <button onClick={() => setStep(2)} className="px-6 py-3 rounded-2xl font-display font-semibold text-sm bg-gradient-to-r from-brand-600 to-accent-violet text-white shadow-glow-brand hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2">
                        Continue to Payment <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                )}

                {step === 2 && (
                  <motion.div
                    key="payment"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25 }}
                    className="p-6 rounded-3xl glass-panel border border-white/10 space-y-6"
                  >
                    <h3 className="font-display text-base font-bold text-white flex items-center gap-2">
                      <span className="w-6 h-6 rounded-lg bg-brand-600 text-white flex items-center justify-center text-[11px]">3</span>
                      Payment Method
                    </h3>

                    {/* Credit Card Graphic Preview */}
                    <div className="relative p-6 rounded-2xl bg-gradient-to-br from-slate-900 via-brand-950/80 to-slate-900 border border-white/20 overflow-hidden shadow-2xl space-y-6">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono font-bold text-brand-300 uppercase tracking-widest">NexCart CyberPay</span>
                        <div className="w-10 h-7 rounded-md bg-gradient-to-tr from-amber-300 via-amber-400 to-amber-600 shadow-md border border-amber-200/40" />
                      </div>

                      <div className="space-y-3">
                        <input
                          type="text"
                          defaultValue="4532 •••• •••• 8892"
                          placeholder="Card Number"
                          className="w-full px-4 py-3 rounded-xl bg-black/40 border border-white/15 text-sm font-mono tracking-widest text-white placeholder:text-slate-500 focus:outline-none focus:border-accent-cyan/60"
                        />
                        <div className="grid grid-cols-2 gap-3 text-xs">
                          <input
                            type="text"
                            defaultValue="12/28"
                            placeholder="MM / YY"
                            className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/15 font-mono text-white placeholder:text-slate-500 focus:outline-none focus:border-accent-cyan/60"
                          />
                          <input
                            type="password"
                            defaultValue="•••"
                            placeholder="CVC"
                            className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/15 font-mono text-white placeholder:text-slate-500 focus:outline-none focus:border-accent-cyan/60"
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                        <span>Cardholder: <strong className="text-white font-semibold">{formData.fullName || 'Valued Customer'}</strong></span>
                        <span className="text-emerald-400 font-bold flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5" /> 256-Bit Encrypted</span>
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5 px-4 py-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-[11px] leading-relaxed">
                      <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
                      <span>Demo sandbox payment active — no real credit card will be charged. Your order will be stored live in your database.</span>
                    </div>

                    <div className="mt-6 flex justify-between items-center">
                      <button onClick={() => setStep(1)} className="px-5 py-3 rounded-2xl glass-panel border border-white/15 text-sm font-semibold text-slate-300 hover:text-white transition-colors flex items-center gap-2">
                        <ArrowLeft className="w-4 h-4" /> Back to Delivery
                      </button>
                      <button
                        onClick={handlePlaceOrder}
                        disabled={placing}
                        className="relative flex items-center gap-2 px-8 py-3.5 rounded-2xl font-display font-bold text-sm bg-gradient-to-r from-brand-600 via-accent-violet to-brand-500 text-white shadow-lg shadow-brand-500/30 hover:shadow-glow-brand hover:scale-[1.02] active:scale-[0.98] disabled:opacity-70 transition-all"
                      >
                        {placing ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" /> Processing Order...
                          </>
                        ) : (
                          <>
                            <Lock className="w-4 h-4" /> Pay {formatPrice(finalTotal)} & Complete Order
                          </>
                        )}
                      </button>
                    </div>
                  </motion.div>
                )}
              </div>

              {/* Right: summary */}
              <div className="lg:sticky lg:top-24">
                <div className="p-6 rounded-3xl glass-panel border border-white/10 space-y-5">
                  <h3 className="font-display text-base font-bold text-white flex items-center gap-2">
                    <ShoppingBag className="w-4 h-4 text-brand-300" /> Order Review
                  </h3>

                  <div className="space-y-3 max-h-52 overflow-y-auto pr-1">
                    {cart.items.map((item) => (
                      <div key={item.product.id} className="flex items-center gap-3 text-xs">
                        <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-slate-900 shrink-0">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={item.product.images[0]} alt={item.product.title} className="object-cover w-full h-full" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-white font-semibold truncate">{item.product.title}</p>
                          <p className="text-slate-500 text-[10px] mt-0.5">Qty {item.quantity}</p>
                        </div>
                        <span className="font-bold text-white">{formatPrice((item.product.discountPrice || item.product.price) * item.quantity)}</span>
                      </div>
                    ))}
                  </div>

                  {/* Coupon */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <div className="relative flex-1">
                        <Tag className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          value={couponInput}
                          onChange={(e) => setCouponInput(e.target.value)}
                          placeholder="Coupon code"
                          className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-brand-500/60 transition-all"
                        />
                      </div>
                      <button onClick={handleApplyCoupon} className="px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold transition-colors">
                        Apply
                      </button>
                    </div>
                    {couponMsg && (
                      <p className={`text-[11px] font-semibold flex items-center gap-1.5 ${couponMsg.ok ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {couponMsg.ok ? <Sparkles className="w-3 h-3" /> : <X className="w-3 h-3" />}
                        {couponMsg.text}
                      </p>
                    )}
                    {cart.discountPercent > 0 && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[10px] font-bold">
                        <Sparkles className="w-3 h-3" /> {cart.couponCode} · {cart.discountPercent}% off
                      </span>
                    )}
                  </div>

                  <div className="pt-4 border-t border-white/10 space-y-2.5 text-xs">
                    <div className="flex justify-between text-slate-400">
                      <span>Subtotal</span>
                      <span className="font-semibold text-white">{formatPrice(subtotal)}</span>
                    </div>
                    {discountAmount > 0 && (
                      <div className="flex justify-between text-emerald-400">
                        <span>Discount ({cart.discountPercent}%)</span>
                        <span>-{formatPrice(discountAmount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-slate-400">
                      <span>Shipping</span>
                      <span className="font-semibold text-white">{shippingFee === 0 ? <span className="text-emerald-400 font-bold">FREE</span> : formatPrice(shippingFee)}</span>
                    </div>
                    <div className="pt-3 border-t border-white/10 flex justify-between text-sm font-extrabold text-white">
                      <span>Total</span>
                      <span className="text-accent-cyan text-lg">{formatPrice(finalTotal)}</span>
                    </div>
                  </div>

                  <div className="text-[10px] text-slate-500 text-center flex items-center justify-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> 30-day money-back guarantee
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
