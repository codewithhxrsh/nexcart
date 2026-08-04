'use client';

import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import AiAssistantWidget from '../components/AiAssistantWidget';
import Hero from '../components/home/Hero';
import TrustedBy from '../components/home/TrustedBy';
import CategoryShowcase from '../components/home/CategoryShowcase';
import FeaturedShowcase from '../components/home/FeaturedShowcase';
import AiBento from '../components/home/AiBento';
import StatsBar from '../components/home/StatsBar';
import NewsletterCta from '../components/home/NewsletterCta';
import { MOCK_PRODUCTS, MOCK_CATEGORIES } from '../data/mockData';
import { useProductStore } from '../store/useProductStore';
import { Product } from '../types';

export default function HomePage() {
  const [mounted, setMounted] = useState(false);
  const [isAiOpen, setIsAiOpen] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  const allProducts = useProductStore((state) => state.products);
  const featuredProducts = (mounted ? allProducts : MOCK_PRODUCTS).filter(
    (p: Product) => p.isFeatured && (!p.approvalStatus || p.approvalStatus === 'APPROVED')
  );

  return (
    <div className="noise relative min-h-screen bg-background flex flex-col">
      {/* Global Navbar */}
      <Navbar onOpenAiAssistant={() => setIsAiOpen(true)} />

      {/* Floating AI Shopping Assistant */}
      <AiAssistantWidget isOpen={isAiOpen} onClose={() => setIsAiOpen(false)} />

      <main className="flex-1">
        {/* Hero */}
        <Hero featuredProducts={featuredProducts} onOpenAiAssistant={() => setIsAiOpen(true)} />

        {/* Brand marquee */}
        <TrustedBy />

        {/* Categories */}
        <CategoryShowcase categories={MOCK_CATEGORIES} />

        {/* Featured products */}
        <FeaturedShowcase products={featuredProducts} totalCount={MOCK_PRODUCTS.length} />

        {/* AI bento */}
        <AiBento onOpenAiAssistant={() => setIsAiOpen(true)} />

        {/* Stats */}
        <StatsBar />

        {/* Newsletter */}
        <NewsletterCta />
      </main>

      {/* Global Footer */}
      <Footer />
    </div>
  );
}
