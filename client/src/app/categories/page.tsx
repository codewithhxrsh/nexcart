'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import AiAssistantWidget from '../../components/AiAssistantWidget';
import CategoryHero from '../../components/categories/CategoryHero';
import CategoryCard from '../../components/categories/CategoryCard';
import { MOCK_CATEGORIES, MOCK_PRODUCTS } from '../../data/mockData';
import { useProductStore } from '../../store/useProductStore';
import { ArrowRight, Sparkles } from 'lucide-react';

export default function CategoriesPage() {
  const [isAiOpen, setIsAiOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  const products = useProductStore((state) => state.products);
  const productList = mounted ? products : MOCK_PRODUCTS;

  const representativeFor = (categoryName: string) =>
    productList.find((p) => p.category === categoryName);

  return (
    <div className="noise relative min-h-screen bg-background flex flex-col">
      <Navbar onOpenAiAssistant={() => setIsAiOpen(true)} />
      <AiAssistantWidget isOpen={isAiOpen} onClose={() => setIsAiOpen(false)} />

      <main className="flex-1">
        <CategoryHero
          categoryCount={MOCK_CATEGORIES.length}
          productCount={productList.length}
          onOpenAiAssistant={() => setIsAiOpen(true)}
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            variants={{ visible: { transition: { staggerChildren: 0.09 } } }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {MOCK_CATEGORIES.map((category) => (
              <motion.div
                key={category.id}
                variants={{
                  hidden: { opacity: 0, y: 32 },
                  visible: {
                    opacity: 1,
                    y: 0,
                    transition: { duration: 0.55, ease: [0.21, 0.47, 0.32, 0.98] as const },
                  },
                }}
              >
                <CategoryCard
                  category={category}
                  product={representativeFor(category.name)}
                />
              </motion.div>
            ))}

            {/* All Products CTA card */}
            <motion.div
              variants={{
                hidden: { opacity: 0, y: 32 },
                visible: {
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.55, ease: [0.21, 0.47, 0.32, 0.98] as const },
                },
              }}
            >
              <Link
                href="/products"
                className="group relative flex flex-col justify-between rounded-[2rem] overflow-hidden p-7 h-full border border-white/10 min-h-[22rem]"
              >
                <div className="absolute inset-0 -z-10 bg-gradient-to-br from-brand-700/60 via-accent-violet/40 to-accent-cyan/30 animate-gradient-x bg-[length:200%_200%] transition-opacity" />
                <div className="absolute inset-0 -z-10 bg-grid-faint bg-[size:38px_38px] opacity-40 [mask-image:radial-gradient(ellipse_at_center,#000_30%,transparent_80%)]" />

                <div>
                  <div className="w-14 h-14 rounded-2xl bg-white/10 border border-white/25 backdrop-blur-md flex items-center justify-center mb-5 group-hover:scale-110 group-hover:rotate-6 transition-transform duration-500">
                    <Sparkles className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/60">
                    No filter needed
                  </span>
                  <h3 className="font-display text-2xl font-bold text-white mt-3 leading-tight">
                    The entire <span className="font-serifAccent italic">arsenal</span>, in one feed
                  </h3>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-display text-lg font-bold text-white">{productList.length}</p>
                    <p className="text-[10px] uppercase tracking-wider text-white/60 mt-0.5">
                      AI-scored products
                    </p>
                  </div>
                  <span className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-white text-background text-xs font-bold transition-transform duration-300 group-hover:translate-x-1 group-hover:shadow-glow-brand">
                    View all
                    <ArrowRight className="w-4 h-4" />
                  </span>
                </div>
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
