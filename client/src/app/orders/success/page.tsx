'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import Navbar from '../../../components/Navbar';
import Footer from '../../../components/Footer';
import { formatPrice } from '../../../lib/utils';
import { useOrderStore } from '../../../store/useOrderStore';
import { formatOrderDate, parseShippingAddress } from '../../../lib/orderStatus';
import { Order } from '../../../types';
import {
  CheckCircle2, ShieldCheck, Download, ArrowRight, Package, Printer,
  Loader2, FileSearch, Sparkles,
} from 'lucide-react';

export default function OrderSuccessPage() {
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const orderId = new URLSearchParams(window.location.search).get('orderId');
    if (!orderId) {
      setNotFound(true);
      setLoading(false);
      return;
    }
    (async () => {
      const fetched = await useOrderStore.getState().fetchOrderById(orderId);
      if (fetched) setOrder(fetched);
      else setNotFound(true);
      setLoading(false);
    })();
  }, []);

  const ship = order ? parseShippingAddress(order) : null;

  if (loading) {
    return (
      <div className="noise relative min-h-screen bg-background flex flex-col">
        <Navbar />
        <main className="flex-1 flex flex-col items-center justify-center py-24">
          <Loader2 className="w-10 h-10 text-brand-400 animate-spin" />
          <p className="mt-4 text-xs text-slate-400">Loading your receipt…</p>
        </main>
        <Footer />
      </div>
    );
  }

  if (notFound || !order) {
    return (
      <div className="noise relative min-h-screen bg-background flex flex-col">
        <Navbar />
        <main className="flex-1 max-w-md mx-auto px-4 py-24 text-center">
          <div className="w-16 h-16 mx-auto rounded-3xl bg-brand-500/15 border border-brand-500/25 flex items-center justify-center mb-5">
            <FileSearch className="w-8 h-8 text-brand-300" />
          </div>
          <h1 className="font-display text-2xl font-bold text-white">
            Order <span className="font-serifAccent italic text-slate-300">not found</span>
          </h1>
          <p className="text-xs text-slate-400 mt-2">
            We couldn't find that receipt. Head to your orders to browse your history.
          </p>
          <Link href="/orders" className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-brand-600 to-accent-violet text-white font-display font-semibold text-sm shadow-glow-brand">
            View my orders <ArrowRight className="w-4 h-4" />
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const subtotal = order.order_items.reduce((a, i) => a + Number(i.price) * i.quantity, 0);
  const difference = subtotal - Number(order.total_amount);

  return (
    <div className="noise relative min-h-screen bg-background flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
        {/* Success header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 220, damping: 14, delay: 0.1 }}
            className="w-20 h-20 rounded-full bg-emerald-500/15 border-2 border-emerald-500/40 flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-emerald-500/25"
          >
            <CheckCircle2 className="w-10 h-10 text-emerald-400" />
          </motion.div>

          <span className="px-3.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-bold uppercase tracking-widest border border-emerald-500/25">
            Payment confirmed
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white mt-4">
            Thank you{ship?.fullName ? `, ${String(ship.fullName).split(' ')[0]}` : ''}!<br />
            <span className="font-serifAccent italic text-slate-300">Order placed.</span>
          </h1>
          <p className="mt-3 text-sm text-slate-400">
            Order <strong className="text-accent-cyan font-display">{order.order_number}</strong> is
            now processing. A receipt is available below.
          </p>
        </motion.div>

        {/* Invoice */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-10 rounded-[2rem] glass-panel border border-white/10 overflow-hidden"
        >
          {/* Invoice header */}
          <div className="px-6 sm:px-8 py-6 border-b border-white/10 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-accent-violet flex items-center justify-center">
                <Package className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="font-display text-sm font-bold text-white">NexCart AI · Receipt</p>
                <p className="text-[10px] text-slate-500">Invoice · {formatOrderDate(order.created_at)}</p>
              </div>
            </div>
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl glass-card border border-white/10 text-xs font-semibold text-slate-200 hover:text-white hover:border-brand-500/40 transition-all print:hidden"
            >
              <Printer className="w-3.5 h-3.5 text-brand-400" /> Download / Print PDF
            </button>
          </div>

          {/* Billing + shipping */}
          <div className="px-6 sm:px-8 py-6 grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
            <div>
              <p className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mb-2">Shipped to</p>
              <p className="text-white font-semibold">{ship?.fullName}</p>
              <p className="text-slate-400 mt-1">{ship?.address}</p>
              <p className="text-slate-400">{ship?.city}, {ship?.postalCode}</p>
              <p className="text-slate-400">{ship?.country}</p>
              <p className="text-slate-500 mt-2">{ship?.email}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mb-2">Payment</p>
              <p className="flex items-center gap-1.5 text-emerald-400 font-bold">
                <ShieldCheck className="w-3.5 h-3.5" /> {order.payment_status}
              </p>
              <p className="text-slate-400 mt-2">Card (demo — no charge)</p>
              <p className="text-slate-500 mt-2">
                {ship?.shippingMethod === 'express' ? 'Express delivery' : 'Standard delivery'}
              </p>
            </div>
          </div>

          {/* Items */}
          <div className="px-6 sm:px-8 py-2 border-t border-white/5">
            {order.order_items.map((item) => (
              <div key={item.id} className="flex items-center gap-4 py-3.5 border-b border-white/5 last:border-0">
                <div className="relative w-14 h-14 rounded-xl overflow-hidden bg-slate-900 shrink-0">
                  <Image src={item.products?.images[0] ?? ''} alt={item.products?.title ?? 'Product'} fill className="object-cover" sizes="56px" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-white truncate">{item.products?.title ?? 'Product'}</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">Qty {item.quantity}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xs font-bold text-white">{formatPrice(Number(item.price))}</p>
                  <p className="text-[10px] text-slate-500">{formatPrice(Number(item.price) * item.quantity)}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Totals */}
          <div className="px-6 sm:px-8 py-6 border-t border-white/5 space-y-2.5 text-xs">
            <div className="flex justify-between text-slate-400">
              <span>Subtotal</span>
              <span className="font-semibold text-white">{formatPrice(subtotal)}</span>
            </div>
            {difference > 0 && (
              <div className="flex justify-between text-emerald-400">
                <span>Discount & shipping</span>
                <span>-{formatPrice(difference)}</span>
              </div>
            )}
            <div className="pt-3 border-t border-white/10 flex justify-between items-center">
              <span className="text-sm font-bold text-white">Total Paid</span>
              <span className="text-accent-cyan text-xl font-display font-bold">{formatPrice(Number(order.total_amount))}</span>
            </div>
          </div>
        </motion.div>

        {/* Actions */}
        <div className="mt-10 flex flex-wrap justify-center gap-4 print:hidden">
          <Link
            href="/orders"
            className="px-6 py-3 rounded-2xl bg-gradient-to-r from-brand-600 to-accent-violet text-white font-display font-semibold text-sm shadow-glow-brand hover:shadow-glow-violet transition-all flex items-center gap-2"
          >
            <Package className="w-4 h-4" /> Track Order Status
          </Link>
          <button
            onClick={() => router.push('/products')}
            className="px-6 py-3 rounded-2xl glass-panel border border-white/15 text-sm font-semibold text-slate-200 hover:text-white transition-colors flex items-center gap-2"
          >
            Continue Shopping <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <p className="mt-8 text-center text-[10px] text-slate-600 flex items-center justify-center gap-1.5 print:hidden">
          <Sparkles className="w-3 h-3" /> This receipt is generated live from your stored order.
        </p>
      </main>

      <Footer />
    </div>
  );
}
