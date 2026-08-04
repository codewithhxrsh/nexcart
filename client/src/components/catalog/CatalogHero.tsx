'use client';

import { motion } from 'framer-motion';
import { Sparkles, Bot, Star, Layers, Package, ArrowUpRight } from 'lucide-react';
import MagneticButton from '../animations/MagneticButton';

interface CatalogHeroProps {
  productCount: number;
  categoryCount: number;
  topRating: number;
  onOpenAiAssistant: () => void;
}

const suggestions = [
  'noise cancelling under $250',
  'mechanical keyboard rgb',
  '4k webcam for streaming',
];

export default function CatalogHero({
  productCount,
  categoryCount,
  topRating,
  onOpenAiAssistant,
}: CatalogHeroProps) {
  return (
    <section className="relative overflow-hidden border-b border-white/5">
      {/* Aurora backdrop */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-40 -left-28 w-[36rem] h-[36rem] rounded-full bg-brand-600/22 blur-[130px] animate-orb-drift" />
        <div className="absolute top-10 right-[-8rem] w-[28rem] h-[28rem] rounded-full bg-accent-violet/18 blur-[120px] animate-orb-drift [animation-delay:-8s]" />
        <div className="absolute inset-0 bg-grid-faint bg-[size:52px_52px] [mask-image:radial-gradient(ellipse_at_center,#000_20%,transparent_72%)]" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-10">
          {/* Copy */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={{ visible: { transition: { staggerChildren: 0.1, delayChildren: 0.1 } } }}
            className="max-w-2xl"
          >
            <motion.div
              variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.21, 0.47, 0.32, 0.98] as const } } }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-panel border border-brand-500/25 text-xs font-semibold text-slate-200 mb-7"
            >
              <Sparkles className="w-3.5 h-3.5 text-accent-cyan animate-pulse-soft" />
              AI-scored catalog · Live inventory
            </motion.div>

            <motion.h1
              variants={{ hidden: { opacity: 0, y: 24 }, visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.21, 0.47, 0.32, 0.98] as const } } }}
              className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-[1.05]"
            >
              The full{' '}
              <span className="text-gradient-brand">arsenal</span>{' '}
              of smart tech, <span className="font-serifAccent italic text-slate-100">curated</span>
            </motion.h1>

            <motion.p
              variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.21, 0.47, 0.32, 0.98] as const } } }}
              className="mt-5 text-sm sm:text-base text-slate-400 leading-relaxed max-w-xl"
            >
              Every product carries an AI-generated verdict — distilled from real reviews,
              ranked by intent, and updated in real time. Filter, sort, or just ask.
            </motion.p>

            <motion.div
              variants={{ hidden: { opacity: 0, y: 16 }, visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.21, 0.47, 0.32, 0.98] as const } } }}
              className="mt-7 flex flex-wrap items-center gap-2"
            >
              <span className="text-[11px] uppercase tracking-[0.2em] text-slate-500 font-semibold mr-1">
                Try&nbsp;&quot;
              </span>
              {suggestions.map((s) => (
                <span
                  key={s}
                  className="px-3 py-1.5 rounded-full glass-panel border border-white/10 text-[11px] text-slate-300 hover:border-accent-cyan/40 hover:text-white transition-colors cursor-default"
                >
                  {s}
                </span>
              ))}
              <span className="text-[11px] uppercase tracking-[0.2em] text-slate-500 font-semibold ml-1">
                &quot;
              </span>
            </motion.div>
          </motion.div>

          {/* Stats + AI CTA */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45, duration: 0.7, ease: [0.21, 0.47, 0.32, 0.98] }}
            className="flex lg:flex-col items-center lg:items-stretch gap-6 lg:gap-8 shrink-0"
          >
            <div className="grid grid-cols-3 gap-4">
              {[
                { icon: Package, value: productCount, label: 'Products', color: 'text-brand-300' },
                { icon: Layers, value: categoryCount, label: 'Categories', color: 'text-accent-violet' },
                { icon: Star, value: topRating, label: 'Top rating', color: 'text-amber-400' },
              ].map((s) => (
                <div key={s.label} className="flex flex-col items-center justify-center rounded-2xl glass-panel border border-white/10 px-5 py-4">
                  <s.icon className={`w-4 h-4 ${s.color} mb-2`} />
                  <p className="font-display text-xl font-bold text-white leading-none">{s.value}</p>
                  <p className="text-[10px] uppercase tracking-wider text-slate-500 mt-1.5">{s.label}</p>
                </div>
              ))}
            </div>

            <MagneticButton
              onClick={onOpenAiAssistant}
              className="sheen group relative flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl bg-gradient-to-r from-brand-600 to-accent-violet text-white font-display font-semibold text-sm shadow-glow-brand hover:shadow-glow-violet transition-shadow"
            >
              <Bot className="w-4 h-4 text-accent-cyan" />
              Describe what you need
              <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </MagneticButton>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
