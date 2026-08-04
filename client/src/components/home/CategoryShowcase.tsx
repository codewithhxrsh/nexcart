'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { Headphones, Watch, Keyboard, Home, Camera, ArrowUpRight, Sparkles } from 'lucide-react';
import { StaggerContainer, StaggerItem } from '../animations/StaggerList';
import { Category } from '../../types';

interface CategoryShowcaseProps {
  categories: Category[];
}

const categoryStyles: Record<string, { icon: React.ReactNode; gradient: string; glow: string }> = {
  audio: {
    icon: <Headphones className="w-7 h-7" />,
    gradient: 'from-brand-600/30 via-brand-500/10 to-transparent',
    glow: 'group-hover:shadow-brand-500/30',
  },
  wearables: {
    icon: <Watch className="w-7 h-7" />,
    gradient: 'from-accent-cyan/25 via-transparent to-transparent',
    glow: 'group-hover:shadow-accent-cyan/25',
  },
  computing: {
    icon: <Keyboard className="w-7 h-7" />,
    gradient: 'from-accent-violet/25 via-transparent to-transparent',
    glow: 'group-hover:shadow-accent-violet/30',
  },
  'smart-home': {
    icon: <Home className="w-7 h-7" />,
    gradient: 'from-emerald-500/25 via-transparent to-transparent',
    glow: 'group-hover:shadow-emerald-500/25',
  },
  camera: {
    icon: <Camera className="w-7 h-7" />,
    gradient: 'from-amber-500/25 via-transparent to-transparent',
    glow: 'group-hover:shadow-amber-500/25',
  },
};

export default function CategoryShowcase({ categories }: CategoryShowcaseProps) {
  return (
    <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
      <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <span className="text-[11px] font-bold uppercase tracking-[0.3em] text-accent-cyan">
            Browse by passion
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mt-3">
            Explore the <span className="font-serifAccent italic text-slate-300">universe</span> of tech
          </h2>
        </motion.div>
        <Link
          href="/categories"
          className="group inline-flex items-center gap-2 text-sm font-semibold text-slate-300 hover:text-white transition-colors"
        >
          View all categories
          <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      </div>

      <StaggerContainer className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4" staggerDelay={0.07}>
        {categories.map((cat) => {
          const style = categoryStyles[cat.slug] || categoryStyles.audio;
          return (
            <StaggerItem key={cat.id}>
              <Link
                href="/products"
                className={`group relative flex flex-col justify-between rounded-3xl glass-panel border border-white/10 overflow-hidden p-6 h-44 transition-all duration-300 hover:-translate-y-1.5 hover:border-white/25 hover:shadow-2xl ${style.glow}`}
              >
                <div className={`absolute inset-0 bg-gradient-to-b ${style.gradient} opacity-70 group-hover:opacity-100 transition-opacity duration-500`} />
                <div className="relative flex items-center justify-between">
                  <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-200 group-hover:text-white group-hover:scale-110 transition-all duration-300 group-hover:rotate-3">
                    {style.icon}
                  </div>
                  <Sparkles className="w-4 h-4 text-white/20 group-hover:text-accent-cyan group-hover:rotate-90 transition-all duration-500" />
                </div>
                <div className="relative">
                  <h3 className="font-display font-semibold text-white text-sm leading-tight">{cat.name}</h3>
                  <p className="text-[11px] text-slate-400 mt-1.5 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse-soft" />
                    {cat.productCount} products
                  </p>
                </div>
              </Link>
            </StaggerItem>
          );
        })}
      </StaggerContainer>
    </section>
  );
}
