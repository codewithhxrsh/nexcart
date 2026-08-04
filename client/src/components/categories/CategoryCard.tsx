'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Headphones, Watch, Keyboard, Home, Camera, ArrowUpRight, Star, Sparkles, Boxes } from 'lucide-react';
import { Category, Product } from '../../types';
import { formatPrice } from '../../lib/utils';

const accents: Record<
  string,
  { icon: React.ReactNode; tint: string; glow: string; chip: string; ring: string }
> = {
  audio: {
    icon: <Headphones className="w-6 h-6" />,
    tint: 'from-brand-600/45 via-brand-600/10 to-transparent',
    glow: 'hover:shadow-brand-500/30',
    chip: 'text-brand-300 bg-brand-500/15 border-brand-500/30',
    ring: 'border-brand-400/30',
  },
  wearables: {
    icon: <Watch className="w-6 h-6" />,
    tint: 'from-accent-cyan/40 via-accent-cyan/10 to-transparent',
    glow: 'hover:shadow-accent-cyan/25',
    chip: 'text-accent-cyan bg-accent-cyan/15 border-accent-cyan/30',
    ring: 'border-accent-cyan/30',
  },
  computing: {
    icon: <Keyboard className="w-6 h-6" />,
    tint: 'from-accent-violet/40 via-accent-violet/10 to-transparent',
    glow: 'hover:shadow-accent-violet/30',
    chip: 'text-accent-violet bg-accent-violet/15 border-accent-violet/30',
    ring: 'border-accent-violet/30',
  },
  'smart-home': {
    icon: <Home className="w-6 h-6" />,
    tint: 'from-emerald-500/35 via-emerald-500/10 to-transparent',
    glow: 'hover:shadow-emerald-500/25',
    chip: 'text-emerald-300 bg-emerald-500/15 border-emerald-500/30',
    ring: 'border-emerald-400/30',
  },
  camera: {
    icon: <Camera className="w-6 h-6" />,
    tint: 'from-amber-500/35 via-amber-500/10 to-transparent',
    glow: 'hover:shadow-amber-500/25',
    chip: 'text-amber-300 bg-amber-500/15 border-amber-500/30',
    ring: 'border-amber-400/30',
  },
};

interface CategoryCardProps {
  category: Category;
  product?: Product;
}

export default function CategoryCard({ category, product }: CategoryCardProps) {
  const accent = accents[category.slug] ?? accents.audio;

  return (
    <motion.article
      whileHover={{ y: -8 }}
      transition={{ type: 'spring', stiffness: 260, damping: 22 }}
      className={`group relative rounded-[2rem] glass-panel border border-white/10 overflow-hidden transition-shadow duration-300 hover:shadow-2xl ${accent.glow}`}
    >
      {/* Art panel */}
      <div className="relative h-48 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br opacity-90 transition-opacity duration-500 group-hover:opacity-100">
          {product && (
            <Image
              src={product.images[0]}
              alt={product.title}
              fill
              className="object-cover opacity-40 transition-all duration-700 group-hover:scale-110 group-hover:opacity-60"
              sizes="(max-width: 768px) 100vw, 33vw"
            />
          )}
          <div className={`absolute inset-0 bg-gradient-to-br ${accent.tint}`} />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/30 to-transparent" />
        </div>

        {/* Icon tile */}
        <div className="absolute top-5 left-5 z-10">
          <div className={`w-14 h-14 rounded-2xl glass-panel border ${accent.ring} flex items-center justify-center text-white shadow-lg backdrop-blur-xl transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6`}>
            {accent.icon}
          </div>
        </div>

        {/* Product count pill */}
        <div className="absolute top-5 right-5 z-10">
          <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[10px] font-bold backdrop-blur-md ${accent.chip}`}>
            <Boxes className="w-3 h-3" />
            {category.productCount ?? 0} items
          </span>
        </div>

        {/* AI verdict chip */}
        {product && (
          <div className="absolute bottom-4 left-5 z-10 max-w-[70%]">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full glass-panel border border-white/15 text-[10px] font-semibold text-slate-200 backdrop-blur-md">
              <Sparkles className="w-3 h-3 text-accent-cyan animate-pulse-soft" />
              AI pick · {product.brand}
            </span>
          </div>
        )}

        {/* Decorative ring */}
        <div className="absolute -bottom-12 -right-12 w-32 h-32 rounded-full border border-white/10 animate-spin-slow pointer-events-none" />
      </div>

      {/* Body */}
      <div className="p-6">
        <h3 className="font-display text-xl font-bold text-white transition-colors">
          {category.name}
        </h3>
        <p className="mt-2 text-xs text-slate-400 leading-relaxed min-h-[3.6rem]">
          {category.description}
        </p>

        <div className="mt-5 pt-4 border-t border-white/5 flex items-center justify-between">
          {product ? (
            <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
              <Star className="w-3.5 h-3.5 text-amber-400 fill-current" />
              <span className="font-bold text-white">{product.rating}</span>
              <span>from {formatPrice(product.price)}</span>
            </div>
          ) : (
            <div className="text-[11px] text-slate-500">Coming soon</div>
          )}

          <Link
            href={`/products?category=${category.slug}`}
            className="relative inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-brand-600 to-accent-violet shadow-brand-500/20 shadow-lg overflow-hidden transition-all duration-300 group-hover:shadow-glow-brand"
          >
            <span className="relative z-10 flex items-center gap-1.5">
              Explore
              <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
