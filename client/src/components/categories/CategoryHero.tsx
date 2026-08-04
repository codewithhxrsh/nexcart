'use client';

import { motion } from 'framer-motion';
import { Sparkles, Layers, Bot, Boxes, ArrowUpRight } from 'lucide-react';
import MagneticButton from '../animations/MagneticButton';

interface CategoryHeroProps {
  categoryCount: number;
  productCount: number;
  onOpenAiAssistant: () => void;
}

export default function CategoryHero({
  categoryCount,
  productCount,
  onOpenAiAssistant,
}: CategoryHeroProps) {
  return (
    <section className="relative overflow-hidden border-b border-white/5">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-40 -right-24 w-[34rem] h-[34rem] rounded-full bg-accent-violet/20 blur-[130px] animate-orb-drift" />
        <div className="absolute bottom-[-10rem] left-[-8rem] w-[30rem] h-[30rem] rounded-full bg-brand-600/20 blur-[130px] animate-orb-drift [animation-delay:-9s]" />
        <div className="absolute inset-0 bg-grid-faint bg-[size:52px_52px] [mask-image:radial-gradient(ellipse_at_center,#000_20%,transparent_72%)]" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-10">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={{ visible: { transition: { staggerChildren: 0.1, delayChildren: 0.1 } } }}
            className="max-w-2xl"
          >
            <motion.div
              variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.21, 0.47, 0.32, 0.98] as const } } }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-panel border border-accent-violet/25 text-xs font-semibold text-slate-200 mb-7"
            >
              <Layers className="w-3.5 h-3.5 text-accent-violet" />
              Explore by category
            </motion.div>

            <motion.h1
              variants={{ hidden: { opacity: 0, y: 24 }, visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.21, 0.47, 0.32, 0.98] as const } } }}
              className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-[1.05]"
            >
              Pick a <span className="text-gradient-brand">lane</span> —<br />
              every one is <span className="font-serifAccent italic text-slate-100">curated</span>
            </motion.h1>

            <motion.p
              variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.21, 0.47, 0.32, 0.98] as const } } }}
              className="mt-5 text-sm sm:text-base text-slate-400 leading-relaxed max-w-xl"
            >
              Five specialist worlds — audio, wearables, computing, smart home and vision.
              Each one hand-scored by our AI across hundreds of real reviews.
            </motion.p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45, duration: 0.7, ease: [0.21, 0.47, 0.32, 0.98] }}
            className="flex items-center lg:flex-col gap-6 shrink-0"
          >
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col items-center rounded-2xl glass-panel border border-white/10 px-6 py-4">
                <Boxes className="w-4 h-4 text-accent-violet mb-2" />
                <p className="font-display text-xl font-bold text-white leading-none">{categoryCount}</p>
                <p className="text-[10px] uppercase tracking-wider text-slate-500 mt-1.5">Categories</p>
              </div>
              <div className="flex flex-col items-center rounded-2xl glass-panel border border-white/10 px-6 py-4">
                <Sparkles className="w-4 h-4 text-brand-300 mb-2" />
                <p className="font-display text-xl font-bold text-white leading-none">{productCount}</p>
                <p className="text-[10px] uppercase tracking-wider text-slate-500 mt-1.5">Products</p>
              </div>
            </div>

            <MagneticButton
              onClick={onOpenAiAssistant}
              className="sheen group relative flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl bg-gradient-to-r from-brand-600 to-accent-violet text-white font-display font-semibold text-sm shadow-glow-brand hover:shadow-glow-violet transition-shadow"
            >
              <Bot className="w-4 h-4 text-accent-cyan" />
              Not sure? Ask AI
              <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </MagneticButton>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
