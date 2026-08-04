'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Sparkles, Star, ShieldCheck, Zap, ChevronDown, Bot } from 'lucide-react';
import MagneticButton from '../animations/MagneticButton';
import { Product } from '../../types';
import { formatPrice } from '../../lib/utils';

interface HeroProps {
  featuredProducts: Product[];
  onOpenAiAssistant: () => void;
}

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.21, 0.47, 0.32, 0.98] as const } },
};

export default function Hero({ featuredProducts, onOpenAiAssistant }: HeroProps) {
  const primary = featuredProducts[0];
  const secondary = featuredProducts[1] || featuredProducts[0];

  return (
    <section className="relative overflow-hidden">
      {/* Aurora orbs */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-32 -left-24 w-[34rem] h-[34rem] rounded-full bg-brand-600/25 blur-[120px] animate-orb-drift" />
        <div className="absolute top-24 right-[-10rem] w-[30rem] h-[30rem] rounded-full bg-accent-violet/20 blur-[120px] animate-orb-drift [animation-delay:-6s]" />
        <div className="absolute bottom-[-8rem] left-1/3 w-[26rem] h-[26rem] rounded-full bg-accent-cyan/15 blur-[120px] animate-orb-drift [animation-delay:-12s]" />
        <div className="absolute inset-0 bg-grid-faint bg-[size:52px_52px] [mask-image:radial-gradient(ellipse_at_center,#000_20%,transparent_72%)]" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-20 lg:pt-24 lg:pb-28">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 lg:gap-10 items-center">
          {/* Copy */}
          <div className="text-center lg:text-left">
            <motion.div
              initial="hidden"
              animate="visible"
              variants={{ visible: { transition: { staggerChildren: 0.12, delayChildren: 0.15 } } }}
            >
              <motion.div variants={fadeUp} className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-panel text-xs font-semibold text-slate-200 border border-brand-500/25 mb-8">
                <span className="relative flex w-2 h-2">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-accent-cyan opacity-60 animate-ping" />
                  <span className="relative inline-flex rounded-full w-2 h-2 bg-accent-cyan" />
                </span>
                AI-Powered Shopping Experience
                <Sparkles className="w-3.5 h-3.5 text-accent-cyan" />
              </motion.div>

              <motion.h1
                variants={fadeUp}
                className="font-display text-5xl sm:text-6xl lg:text-[4.4rem] font-bold tracking-tight text-white leading-[1.04]"
              >
                Commerce that{' '}
                <span className="text-gradient-brand">thinks</span>
                {' '}ahead of{' '}
                <span className="font-serifAccent italic text-slate-100">you.</span>
              </motion.h1>

              <motion.p
                variants={fadeUp}
                className="mt-6 text-base sm:text-lg text-slate-400 max-w-xl leading-relaxed mx-auto lg:mx-0"
              >
                Handpicked tech, decoded by intelligence. Ask anything in plain language, get
                instant AI recommendations, and check out frictionlessly with Stripe.
              </motion.p>

              <motion.div
                variants={fadeUp}
                className="mt-10 flex flex-wrap items-center justify-center lg:justify-start gap-4"
              >
                <Link
                  href="/products"
                  className="group sheen relative px-8 py-4 rounded-2xl font-display font-semibold text-sm text-white bg-gradient-to-r from-brand-600 via-brand-500 to-accent-violet shadow-glow-brand hover:shadow-glow-violet hover:-translate-y-0.5 transition-all duration-300 flex items-center gap-2"
                >
                  Explore the Catalog
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </Link>

                <MagneticButton
                  onClick={onOpenAiAssistant}
                  className="px-8 py-4 rounded-2xl font-display font-semibold text-sm text-white glass-panel border border-white/15 hover:border-accent-cyan/50 transition-colors flex items-center gap-2"
                >
                  <Bot className="w-4 h-4 text-accent-cyan" />
                  Ask the AI Assistant
                </MagneticButton>
              </motion.div>

              <motion.div
                variants={fadeUp}
                className="mt-12 flex items-center justify-center lg:justify-start gap-6 flex-wrap"
              >
                <div className="flex items-center gap-2">
                  <div className="flex -space-x-2">
                    {['from-brand-500 to-accent-violet', 'from-accent-cyan to-emerald-500', 'from-amber-500 to-rose-500', 'from-slate-400 to-slate-600'].map((g, i) => (
                      <div
                        key={i}
                        className={`w-8 h-8 rounded-full bg-gradient-to-br ${g} ring-2 ring-background flex items-center justify-center text-[10px] font-bold text-white`}
                      >
                        {['AK', 'JM', 'SR', 'TN'][i]}
                      </div>
                    ))}
                  </div>
                  <div className="text-left">
                    <div className="flex items-center gap-1 text-amber-400">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-current" />
                      ))}
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Trusted by <span className="text-slate-200 font-semibold">12,000+</span> smart shoppers
                    </p>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </div>

          {/* Floating product visual */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.9, ease: [0.21, 0.47, 0.32, 0.98], delay: 0.3 }}
            className="relative hidden sm:block"
          >
            <div className="relative mx-auto max-w-md lg:max-w-lg">
              {/* Glow behind main card */}
              <div className="absolute inset-0 -z-10 bg-gradient-radial from-brand-500/30 via-accent-violet/15 to-transparent rounded-full blur-2xl scale-90 animate-pulse-soft" />

              {/* Main product card */}
              {primary && (
                <Link
                  href={`/products/${primary.id}`}
                  className="group block relative rounded-[2rem] glass-panel border border-white/12 overflow-hidden shadow-card-float animate-float"
                >
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <Image
                      src={primary.images[0]}
                      alt={primary.title}
                      fill
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                      sizes="(max-width: 1024px) 100vw, 50vw"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent" />
                    <div className="absolute top-4 left-4 px-3 py-1.5 rounded-full glass-panel text-[10px] font-bold uppercase tracking-widest text-accent-cyan flex items-center gap-1.5">
                      <Sparkles className="w-3 h-3 animate-pulse-soft" /> AI Verified
                    </div>
                  </div>
                  <div className="p-5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="font-display font-semibold text-white text-base truncate">{primary.title}</h3>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        {primary.category} · {primary.stock} in stock
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-display font-bold text-lg text-white">
                        {formatPrice(primary.discountPrice || primary.price)}
                      </p>
                      {primary.discountPrice && (
                        <p className="text-[11px] text-slate-500 line-through">{formatPrice(primary.price)}</p>
                      )}
                    </div>
                  </div>
                </Link>
              )}

              {/* Floating rating chip */}
              {primary && (
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 1 }}
                  className="absolute -left-6 lg:-left-10 top-16 glass-panel rounded-2xl px-4 py-3 shadow-card-float border border-white/10 animate-float [animation-delay:-2s]"
                >
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-amber-400/15 flex items-center justify-center">
                      <Star className="w-4 h-4 text-amber-400 fill-current" />
                    </div>
                    <div>
                      <p className="font-display font-bold text-white text-sm leading-none">{primary.rating}</p>
                      <p className="text-[10px] text-slate-400 mt-1">{primary.reviewCount} reviews</p>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Floating AI insight chip */}
              {primary?.aiSummary && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.2 }}
                  className="absolute -right-4 lg:-right-8 bottom-24 max-w-[15rem] glass-panel rounded-2xl px-4 py-3 border border-brand-500/30 shadow-card-float animate-float-slow"
                >
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-brand-500/20 flex items-center justify-center shrink-0">
                      <Bot className="w-3.5 h-3.5 text-accent-cyan" />
                    </div>
                    <p className="text-[11px] text-slate-200 leading-snug line-clamp-3">{primary.aiSummary}</p>
                  </div>
                </motion.div>
              )}

              {/* Secondary mini card */}
              {secondary && (
                <motion.div
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 1.4 }}
                  className="absolute -bottom-8 left-6 flex items-center gap-3 glass-panel rounded-2xl px-4 py-3 border border-white/10 shadow-card-float animate-float [animation-delay:-4s]"
                >
                  <div className="relative w-12 h-12 rounded-xl overflow-hidden shrink-0">
                    <Image
                      src={secondary.images[0]}
                      alt={secondary.title}
                      fill
                      className="object-cover"
                      sizes="48px"
                    />
                  </div>
                  <div>
                    <p className="text-[11px] font-bold text-white line-clamp-1">{secondary.title}</p>
                    <p className="text-[11px] text-accent-cyan font-bold mt-0.5 flex items-center gap-1">
                      <Zap className="w-3 h-3" /> {formatPrice(secondary.discountPrice || secondary.price)}
                    </p>
                  </div>
                </motion.div>
              )}

              {/* Decorative ring */}
              <div className="absolute -top-10 -right-10 w-28 h-28 rounded-full border border-brand-500/20 animate-spin-slow pointer-events-none" />
              <div className="absolute -top-6 -right-6 w-20 h-20 rounded-full border border-dashed border-accent-cyan/25 animate-spin-slow [animation-direction:reverse] pointer-events-none" />
            </div>
          </motion.div>
        </div>

        {/* Trust strip */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.6, duration: 1 }}
          className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-4"
        >
          {[
            { icon: ShieldCheck, label: 'Secure Checkout', sub: 'Encrypted Stripe', color: 'text-emerald-400' },
            { icon: Zap, label: 'Instant Ship', sub: 'Same-day dispatch', color: 'text-accent-cyan' },
            { icon: Bot, label: '24/7 AI Support', sub: 'Always available', color: 'text-accent-violet' },
            { icon: Sparkles, label: 'Smart Deals', sub: 'AI price alerts', color: 'text-amber-400' },
          ].map((item) => (
            <div key={item.label} className="flex items-center gap-3 rounded-2xl glass-panel px-4 py-3.5 border border-white/8">
              <item.icon className={`w-5 h-5 ${item.color} shrink-0`} />
              <div>
                <p className="font-display font-semibold text-white text-sm leading-none">{item.label}</p>
                <p className="text-[11px] text-slate-500 mt-1">{item.sub}</p>
              </div>
            </div>
          ))}
        </motion.div>

        {/* Scroll hint */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2 }}
          className="hidden md:flex justify-center mt-16"
        >
          <motion.div animate={{ y: [0, 8, 0] }} transition={{ duration: 1.8, repeat: Infinity }} className="flex flex-col items-center gap-1 text-slate-600">
            <span className="text-[10px] uppercase tracking-[0.3em]">Scroll</span>
            <ChevronDown className="w-4 h-4" />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
