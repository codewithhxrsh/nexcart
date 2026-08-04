'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import AiAssistantWidget from '../../components/AiAssistantWidget';
import { formatPrice } from '../../lib/utils';
import { useAuthStore } from '../../store/useAuthStore';
import { useOrderStore } from '../../store/useOrderStore';
import OrderTrackerModal from '../../components/OrderTrackerModal';
import {
  effectiveStatus, stepIndex, ORDER_STEPS, statusLabel,
  formatOrderDate, formatOrderTime, parseShippingAddress,
} from '../../lib/orderStatus';
import {
  Package, Truck, CheckCircle2, Clock, ArrowRight, PackageOpen,
  ReceiptText, ShieldCheck, ChevronDown, User, Sparkles, XCircle, Navigation,
} from 'lucide-react';

const STEP_META = [
  { icon: CheckCircle2, label: 'Confirmed', color: 'text-emerald-400', glow: 'shadow-emerald-500/30' },
  { icon: Truck, label: 'In Transit', color: 'text-accent-cyan', glow: 'shadow-accent-cyan/30' },
  { icon: Package, label: 'Delivered', color: 'text-brand-300', glow: 'shadow-brand-500/30' },
];

export default function OrdersPage() {
  const [isAiOpen, setIsAiOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [trackingOrder, setTrackingOrder] = useState<any>(null);
  const user = useAuthStore((s) => s.user);
  const { orders, loading, fetchOrders } = useOrderStore();

  useEffect(() => {
    if (user) fetchOrders();
  }, [user, fetchOrders]);

  const activeCount = orders.filter((o) => effectiveStatus(o) !== 'DELIVERED').length;
  const deliveredCount = orders.filter((o) => effectiveStatus(o) === 'DELIVERED').length;
  const totalSpent = orders.reduce((acc, o) => acc + Number(o.total_amount), 0);

  return (
    <div className="noise relative min-h-screen bg-background flex flex-col">
      <Navbar onOpenAiAssistant={() => setIsAiOpen(true)} />
      <AiAssistantWidget isOpen={isAiOpen} onClose={() => setIsAiOpen(false)} />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden border-b border-white/5">
          <div className="pointer-events-none absolute inset-0 -z-10">
            <div className="absolute -top-32 -right-24 w-[30rem] h-[30rem] rounded-full bg-brand-600/20 blur-[130px] animate-orb-drift" />
            <div className="absolute bottom-[-8rem] left-[-6rem] w-[26rem] h-[26rem] rounded-full bg-accent-cyan/15 blur-[120px] animate-orb-drift [animation-delay:-9s]" />
            <div className="absolute inset-0 bg-grid-faint bg-[size:52px_52px] [mask-image:radial-gradient(ellipse_at_center,#000_20%,transparent_72%)]" />
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="flex flex-col lg:flex-row lg:items-end justify-between gap-8"
            >
              <div>
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-panel border border-brand-500/25 text-xs font-semibold text-slate-200 mb-5">
                  <ReceiptText className="w-3.5 h-3.5 text-accent-cyan" /> Live order tracking
                </div>
                <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-white leading-[1.05]">
                  Your <span className="text-gradient-brand">orders</span>,<br />
                  every <span className="font-serifAccent italic text-slate-100">step</span> tracked
                </h1>
                <p className="mt-4 text-sm text-slate-400 max-w-xl">
                  Real-time delivery timeline, receipts and status — synced straight from the database.
                </p>
              </div>

              {user && orders.length > 0 && (
                <div className="grid grid-cols-3 gap-4">
                  {[
                    { label: 'Active', value: activeCount, icon: Truck, color: 'text-accent-cyan' },
                    { label: 'Delivered', value: deliveredCount, icon: Package, color: 'text-emerald-400' },
                    { label: 'Spent', value: `$${totalSpent.toFixed(0)}`, icon: ShieldCheck, color: 'text-brand-300' },
                  ].map((s) => (
                    <div key={s.label} className="flex flex-col items-center rounded-2xl glass-panel border border-white/10 px-5 py-4">
                      <s.icon className={`w-4 h-4 ${s.color} mb-2`} />
                      <p className="font-display text-xl font-bold text-white leading-none">{s.value}</p>
                      <p className="text-[10px] uppercase tracking-wider text-slate-500 mt-1.5">{s.label}</p>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </div>
        </section>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          {!user ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-md mx-auto rounded-[2rem] glass-panel border border-white/10 p-10 text-center"
            >
              <div className="w-16 h-16 mx-auto rounded-3xl bg-brand-500/15 border border-brand-500/25 flex items-center justify-center mb-5">
                <User className="w-8 h-8 text-brand-300" />
              </div>
              <h2 className="font-display text-xl font-bold text-white">Sign in to see your orders</h2>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Your order history is linked to your account. Log in to track deliveries and grab receipts.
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
          ) : loading ? (
            <div className="space-y-6">
              {Array.from({ length: 2 }).map((_, i) => (
                <div key={i} className="rounded-3xl glass-panel border border-white/8 p-6 space-y-5">
                  <div className="relative overflow-hidden h-5 w-56 rounded-full bg-white/5">
                    <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/10 to-transparent" />
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    {Array.from({ length: 3 }).map((_, j) => (
                      <div key={j} className="relative overflow-hidden h-20 rounded-2xl bg-white/5">
                        <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/10 to-transparent" />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : orders.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-md mx-auto rounded-[2rem] glass-panel border border-white/10 p-10 text-center"
            >
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                className="w-16 h-16 mx-auto rounded-3xl bg-brand-500/15 border border-brand-500/25 flex items-center justify-center mb-5"
              >
                <PackageOpen className="w-8 h-8 text-brand-300" />
              </motion.div>
              <h2 className="font-display text-xl font-bold text-white">
                No orders <span className="font-serifAccent italic text-slate-300">yet</span>
              </h2>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Your order history will live here. Pick something smart and start a tracking story.
              </p>
              <Link href="/products" className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-brand-600 to-accent-violet text-white font-display font-semibold text-sm shadow-glow-brand">
                Explore the catalog <ArrowRight className="w-4 h-4" />
              </Link>
            </motion.div>
          ) : (
            <div className="space-y-6">
              <AnimatePresence>
                {orders.map((order, idx) => {
                  const status = effectiveStatus(order);
                  const progress = stepIndex(status);
                  const ship = parseShippingAddress(order);
                  return (
                    <motion.article
                      key={order.id}
                      initial={{ opacity: 0, y: 24 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: idx * 0.06, ease: [0.21, 0.47, 0.32, 0.98] }}
                      className="group relative rounded-[2rem] glass-panel border border-white/10 overflow-hidden hover:border-brand-500/30 transition-colors"
                    >
                      {/* Header */}
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 px-6 pt-6 pb-5 border-b border-white/5">
                        <div className="flex items-center gap-4">
                          <div className="w-11 h-11 rounded-2xl bg-brand-500/15 border border-brand-500/25 flex items-center justify-center">
                            <Package className="w-5 h-5 text-brand-300" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="font-display text-sm font-bold text-white">{order.order_number}</h3>
                              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                                status === 'CANCELLED'
                                  ? 'bg-rose-500/15 text-rose-400 border-rose-500/30'
                                  : status === 'DELIVERED'
                                  ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                                  : status === 'SHIPPED'
                                  ? 'bg-accent-cyan/15 text-accent-cyan border-accent-cyan/30'
                                  : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                              }`}>
                                {statusLabel(status)}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500 mt-1">
                              {formatOrderDate(order.created_at)} at {formatOrderTime(order.created_at)} · {order.order_items.reduce((a, i) => a + i.quantity, 0)} item(s)
                            </p>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-[10px] uppercase tracking-wider text-slate-500">Total paid</p>
                          <p className="font-display text-xl font-bold text-white mt-0.5">{formatPrice(Number(order.total_amount))}</p>
                        </div>
                      </div>

                      {/* Timeline / Cancelled banner */}
                      {status === 'CANCELLED' ? (
                        <div className="px-6 py-4 my-1">
                          <div className="w-full bg-rose-500/10 border border-rose-500/25 rounded-2xl p-4 flex items-center justify-between text-rose-300 text-xs font-semibold">
                            <span className="flex items-center gap-2">
                              <XCircle className="w-5 h-5 text-rose-400 shrink-0" />
                              This order has been cancelled by the store administrator.
                            </span>
                            <span className="text-[10px] uppercase font-bold text-rose-400 bg-rose-500/15 border border-rose-500/30 px-2.5 py-1 rounded-xl">
                              Cancelled
                            </span>
                          </div>
                        </div>
                      ) : (
                        <div className="px-6 py-5">
                          <div className="relative flex items-center justify-between">
                            {/* progress line */}
                            <div className="absolute left-0 right-0 top-5 h-0.5 bg-white/8" />
                            <motion.div
                              className="absolute left-0 top-5 h-0.5 bg-gradient-to-r from-brand-500 via-accent-violet to-emerald-500"
                              initial={{ width: '0%' }}
                              animate={{ width: `${(progress / 2) * 100}%` }}
                              transition={{ duration: 0.8, ease: 'easeOut' }}
                            />
                            {STEP_META.map((step, i) => {
                              const active = i <= progress;
                              return (
                                <div key={step.label} className="relative flex flex-col items-center gap-2 z-10">
                                  <div className={`w-10 h-10 rounded-full flex items-center justify-center border transition-all duration-300 ${
                                    active
                                      ? `bg-gradient-to-br from-brand-600 to-accent-violet text-white border-transparent shadow-lg ${step.glow}`
                                      : 'bg-background text-slate-600 border-white/10'
                                  }`}>
                                    <step.icon className="w-4 h-4" />
                                  </div>
                                  <span className={`text-[10px] font-bold uppercase tracking-wider ${active ? 'text-white' : 'text-slate-600'}`}>
                                    {step.label}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Items preview */}
                      <div className="px-6 pb-5 flex items-center gap-3 overflow-x-auto">
                        {order.order_items.map((item) => (
                          <div key={item.id} className="flex items-center gap-3 rounded-2xl glass-card border border-white/10 px-3 py-2 min-w-max">
                            <div className="relative w-10 h-10 rounded-xl overflow-hidden bg-slate-900 shrink-0">
                              <Image src={item.products?.images[0] ?? ''} alt={item.products?.title ?? 'Product'} fill className="object-cover" sizes="40px" />
                            </div>
                            <div className="max-w-[10rem]">
                              <p className="text-[11px] font-semibold text-white truncate">{item.products?.title}</p>
                              <p className="text-[10px] text-slate-500 mt-0.5">Qty {item.quantity} · {formatPrice(Number(item.price))}</p>
                            </div>
                          </div>
                        ))}
                        {order.order_items.length === 0 && (
                          <p className="text-xs text-slate-500">Order items unavailable</p>
                        )}
                      </div>

                      {/* Footer */}
                      <div className="px-6 py-4 border-t border-white/5 flex flex-wrap items-center justify-between gap-3">
                        <button
                          onClick={() => setExpanded(expanded === order.id ? null : order.id)}
                          className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
                        >
                          <ChevronDown className={`w-4 h-4 transition-transform ${expanded === order.id ? 'rotate-180' : ''}`} />
                          {expanded === order.id ? 'Hide details' : 'Delivery details'}
                        </button>
                        <div className="flex items-center gap-3">
                          <span className="flex items-center gap-1.5 text-[11px] text-emerald-400 font-semibold">
                            <ShieldCheck className="w-3.5 h-3.5" /> Payment {order.payment_status}
                          </span>
                          <button
                            onClick={() => setTrackingOrder(order)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl glass-card border border-accent-cyan/40 text-accent-cyan hover:bg-accent-cyan/15 text-xs font-bold transition"
                          >
                            <Navigation className="w-3.5 h-3.5 text-accent-cyan" /> Track Live GPS
                          </button>
                          <Link
                            href={`/orders/success?orderId=${order.id}`}
                            className="group/receipt inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-brand-600 to-accent-violet text-white text-xs font-bold shadow-brand-500/20 shadow-lg hover:shadow-glow-brand transition-all"
                          >
                            Invoice receipt <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover/receipt:translate-x-0.5" />
                          </Link>
                        </div>
                      </div>

                      {/* Expandable */}
                      <AnimatePresence>
                        {expanded === order.id && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3 }}
                            className="overflow-hidden"
                          >
                            <div className="px-6 pb-6 grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs border-t border-white/5 pt-4">
                              <div className="rounded-2xl glass-card border border-white/10 p-4">
                                <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold mb-3 flex items-center gap-1.5">
                                  <Truck className="w-3.5 h-3.5" /> Shipping Address
                                </p>
                                <p className="text-white font-semibold">{ship.fullName}</p>
                                <p className="text-slate-400 mt-1">{ship.address}</p>
                                <p className="text-slate-400">{ship.city}, {ship.postalCode}</p>
                                <p className="text-slate-400">{ship.country}</p>
                                <p className="text-slate-500 mt-2">{ship.shippingMethod === 'express' ? 'Express delivery' : 'Standard delivery'}</p>
                              </div>
                              <div className="rounded-2xl glass-card border border-white/10 p-4 space-y-2">
                                <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold mb-2 flex items-center gap-1.5">
                                  <Sparkles className="w-3.5 h-3.5" /> Order Summary
                                </p>
                                {order.order_items.map((item) => (
                                  <div key={item.id} className="flex justify-between text-slate-400">
                                    <span className="truncate pr-3">{item.products?.title} × {item.quantity}</span>
                                    <span className="text-white font-semibold shrink-0">{formatPrice(Number(item.price) * item.quantity)}</span>
                                  </div>
                                ))}
                                <div className="pt-2 border-t border-white/10 flex justify-between font-bold text-white">
                                  <span>Total</span>
                                  <span className="text-accent-cyan">{formatPrice(Number(order.total_amount))}</span>
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.article>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </div>
      </main>

      <Footer />
      {trackingOrder && <OrderTrackerModal order={trackingOrder} isOpen={Boolean(trackingOrder)} onClose={() => setTrackingOrder(null)} />}
    </div>
  );
}
