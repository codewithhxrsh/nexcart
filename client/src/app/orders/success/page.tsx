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
  Loader2, FileSearch, Sparkles, QrCode, Building2, CreditCard,
} from 'lucide-react';

export default function OrderSuccessPage() {
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const orderId = new URLSearchParams(window.location.search).get('orderId');
    if (!orderId) {
      setNotFound(true);
      setLoading(false);
      return;
    }
    (async () => {
      try {
        const fetched = await useOrderStore.getState().fetchOrderById(orderId);
        if (fetched) setOrder(fetched);
        else setNotFound(true);
      } catch (err) {
        console.error('Error fetching order receipt:', err);
        setNotFound(true);
      } finally {
        setLoading(false);
      }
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
      <div className="print:hidden">
        <Navbar />
      </div>

      <main className="flex-1 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
        {/* Success header (Hidden during print) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center print:hidden"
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

        {/* Executive Luxury Printable Invoice Container */}
        <motion.div
          id="printable-invoice"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-10 rounded-[2.5rem] glass-panel border border-white/15 overflow-hidden bg-slate-900/90 shadow-2xl relative"
        >
          {/* Top Brand Accent Gradient Strip */}
          <div className="h-2 w-full bg-gradient-to-r from-brand-500 via-accent-violet to-accent-cyan" />

          {/* Invoice Header */}
          <div className="p-6 sm:p-8 border-b border-white/10 flex flex-col sm:flex-row items-start justify-between gap-6">
            {/* Company Info (Left) */}
            <div className="flex items-start gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-brand-600 via-accent-violet to-accent-cyan flex items-center justify-center shrink-0 shadow-lg shadow-brand-500/25">
                <Package className="w-6 h-6 text-white" />
              </div>
              <div className="space-y-0.5">
                <h2 className="font-display text-lg sm:text-xl font-extrabold text-white tracking-tight flex items-center gap-2">
                  NexCart AI <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-brand-500/20 text-brand-300 border border-brand-500/30">Inc. Official</span>
                </h2>
                <p className="text-xs text-slate-400">100 Cyberpunk Way, Suite 400 · San Francisco, CA 94107</p>
                <p className="text-[11px] text-slate-500 font-medium">VAT / Tax ID: US-AI-9948271 · support@nexcart.ai</p>
              </div>
            </div>

            {/* Receipt Status & Print Button (Right) */}
            <div className="flex flex-col items-start sm:items-end text-left sm:text-right space-y-2 w-full sm:w-auto">
              <div className="flex items-center gap-2">
                <p className="font-display text-xs font-extrabold text-white uppercase tracking-wider">TAX INVOICE & RECEIPT</p>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 text-[11px] font-bold border border-emerald-500/30">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> {order.payment_status || 'PAID'}
                </span>
              </div>
              <p className="text-xs text-accent-cyan font-mono font-bold">#{order.order_number}</p>
              <p className="text-[11px] text-slate-400 font-medium">Date: {formatOrderDate(order.created_at)}</p>
              
              <div className="pt-2 print:hidden">
                <button
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-brand-600 via-accent-violet to-brand-500 text-white text-xs font-bold shadow-lg shadow-brand-500/25 hover:shadow-glow-brand hover:scale-[1.02] active:scale-[0.98] transition-all"
                >
                  <Printer className="w-4 h-4 text-white" /> Download / Print PDF
                </button>
              </div>
            </div>
          </div>

          {/* Billing & Order Details Grid */}
          <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs border-b border-white/10 bg-slate-950/30">
            <div className="p-4 rounded-2xl glass-card border border-white/10 space-y-1">
              <p className="text-[10px] uppercase tracking-widest text-brand-300 font-bold mb-2 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5" /> Customer & Shipping Info
              </p>
              <p className="text-white font-bold text-xs">{ship?.fullName || 'Valued Customer'}</p>
              <p className="text-slate-300 text-[11px]">{ship?.address || 'Standard Address'}</p>
              <p className="text-slate-300 text-[11px]">{ship?.city}{ship?.postalCode ? `, ${ship.postalCode}` : ''}</p>
              <p className="text-slate-300 text-[11px]">{ship?.country || 'United States'}</p>
              <p className="text-slate-400 pt-0.5 text-[11px] font-medium">{ship?.email}</p>
            </div>

            <div className="p-4 rounded-2xl glass-card border border-white/10 space-y-1.5 text-[11px]">
              <p className="text-[10px] uppercase tracking-widest text-accent-cyan font-bold mb-2 flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5" /> Order Summary & Payment
              </p>
              <div className="flex justify-between text-slate-300">
                <span className="text-slate-400">Order Number:</span>
                <span className="font-mono text-white font-semibold">{order.order_number}</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span className="text-slate-400">Payment Status:</span>
                <span className="text-emerald-400 font-bold">{order.payment_status || 'PAID'}</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span className="text-slate-400">Payment Method:</span>
                <span className="text-white font-medium">Credit Card (Demo Verified)</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span className="text-slate-400">Fulfillment Method:</span>
                <span className="text-white font-medium">{ship?.shippingMethod === 'express' ? 'Express Air Dispatch' : 'Standard Ground Fulfillment'}</span>
              </div>
            </div>
          </div>

          {/* Items Table */}
          <div className="p-6 border-b border-white/10">
            <p className="text-[10px] uppercase tracking-widest text-slate-400 font-bold mb-3">Itemized Products</p>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-white/10 text-[10px] uppercase tracking-wider text-slate-400 font-bold">
                    <th className="pb-2 pl-1">Product Description</th>
                    <th className="pb-2 text-center">Qty</th>
                    <th className="pb-2 text-right">Unit Price</th>
                    <th className="pb-2 text-right pr-1">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {(order.order_items || []).map((item) => (
                    <tr key={item.id} className="group">
                      <td className="py-3 pl-1">
                        <div className="flex items-center gap-3">
                          <div className="relative w-9 h-9 rounded-xl overflow-hidden bg-slate-900 shrink-0 border border-white/10">
                            <Image src={item.products?.images?.[0] ?? ''} alt={item.products?.title ?? 'Product'} fill className="object-cover" sizes="36px" />
                          </div>
                          <div>
                            <p className="font-bold text-white text-xs">{item.products?.title ?? 'Product'}</p>
                            <p className="text-[10px] text-slate-400">{item.products?.category || 'General Product'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 text-center font-bold text-slate-300 text-xs">{item.quantity}</td>
                      <td className="py-3 text-right font-medium text-slate-300 text-xs">{formatPrice(Number(item.price))}</td>
                      <td className="py-3 text-right pr-1 font-bold text-white text-xs">{formatPrice(Number(item.price) * item.quantity)}</td>
                    </tr>
                  ))}
                  {(!order.order_items || order.order_items.length === 0) && (
                    <tr>
                      <td colSpan={4} className="py-4 text-center text-xs text-slate-400">Order item details loaded.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Summary & Totals Block */}
          <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-6 items-center bg-slate-950/40">
            {/* Left Verification Badge */}
            <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-white/5 border border-white/10">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500/20 to-brand-500/20 border border-emerald-500/30 flex items-center justify-center shrink-0">
                <QrCode className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <p className="text-xs font-bold text-white flex items-center gap-1">
                  Verified Digital Receipt <Sparkles className="w-3 h-3 text-accent-cyan" />
                </p>
                <p className="text-[10px] text-slate-400 mt-0.5">Authenticity Seal Hash: <span className="font-mono text-slate-300">96A1BF07-2026-NEX</span></p>
              </div>
            </div>

            {/* Right Financial Breakdown */}
            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-slate-300">
                <span className="text-slate-400 font-medium">Subtotal</span>
                <span className="font-semibold text-white">{formatPrice(subtotal)}</span>
              </div>
              {difference > 0 && (
                <div className="flex justify-between text-emerald-400">
                  <span className="font-medium">Promotional Discount</span>
                  <span>-{formatPrice(difference)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-300">
                <span className="text-slate-400 font-medium">Standard Tax (0.00%)</span>
                <span className="font-semibold text-white">$0.00</span>
              </div>
              <div className="pt-2.5 border-t border-white/15 flex justify-between items-center">
                <span className="text-xs font-extrabold text-white">TOTAL PAID</span>
                <span className="text-accent-cyan text-xl font-display font-extrabold tracking-tight px-3.5 py-1 rounded-xl bg-accent-cyan/10 border border-accent-cyan/30">
                  {formatPrice(Number(order.total_amount))}
                </span>
              </div>
            </div>
          </div>

          {/* Footer Note */}
          <div className="px-6 py-3 bg-slate-950 border-t border-white/10 text-center">
            <p className="text-[10px] text-slate-400 font-medium">
              Thank you for shopping with <strong className="text-white">NexCart AI</strong>. Need help? Visit <strong className="text-accent-cyan">nexcart.ai/support</strong> or email <strong className="text-slate-200">support@nexcart.ai</strong>
            </p>
          </div>
        </motion.div>

        {/* Actions (Hidden during print) */}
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

      <div className="print:hidden">
        <Footer />
      </div>
    </div>
  );
}
