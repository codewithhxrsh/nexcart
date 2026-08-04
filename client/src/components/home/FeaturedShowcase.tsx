'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import ProductCard from '../ProductCard';
import { Product } from '../../types';

interface FeaturedShowcaseProps {
  products: Product[];
  totalCount: number;
}

export default function FeaturedShowcase({ products, totalCount }: FeaturedShowcaseProps) {
  return (
    <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
      <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <span className="text-[11px] font-bold uppercase tracking-[0.3em] text-accent-violet">
            Handpicked by intelligence
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mt-3">
            This week's <span className="text-gradient-brand">curated</span> picks
          </h2>
          <p className="text-sm text-slate-400 mt-3 max-w-md">
            Every product below is scored against 500+ real reviews and surfaced by our
            recommendation engine.
          </p>
        </motion.div>
        <Link
          href="/products"
          className="group sheen relative inline-flex items-center gap-2 px-6 py-3 rounded-2xl glass-panel border border-white/15 text-sm font-semibold text-white hover:border-brand-500/50 transition-all"
        >
          Browse full catalog
          <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          <span className="absolute -top-2 -right-2 px-2 py-0.5 rounded-full bg-brand-500 text-[10px] font-bold">
            {totalCount}
          </span>
        </Link>
      </div>

      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-80px' }}
        variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5"
      >
        {products.map((prod, i) => (
          <motion.div
            key={prod.id}
            variants={{
              hidden: { opacity: 0, y: 32 },
              visible: {
                opacity: 1,
                y: 0,
                transition: { duration: 0.55, ease: [0.21, 0.47, 0.32, 0.98], delay: i * 0.05 },
              },
            }}
          >
            <ProductCard product={prod} />
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}
