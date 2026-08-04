'use client';

import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import ProductCard from '../../components/ProductCard';
import AiAssistantWidget from '../../components/AiAssistantWidget';
import CatalogHero from '../../components/catalog/CatalogHero';
import CategoryPills from '../../components/catalog/CategoryPills';
import CatalogToolbar from '../../components/catalog/CatalogToolbar';
import EmptyState from '../../components/catalog/EmptyState';
import ProductSkeleton from '../../components/catalog/ProductSkeleton';
import { MOCK_CATEGORIES } from '../../data/mockData';
import { useProductStore } from '../../store/useProductStore';

export default function ProductsPage() {
  const [mounted, setMounted] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('featured');
  const [isAiOpen, setIsAiOpen] = useState<boolean>(false);

  useEffect(() => {
    setMounted(true);
    const params = new URLSearchParams(window.location.search);
    const category = params.get('category');
    if (category) setSelectedCategory(category);
    const query = params.get('search');
    if (query) setSearchQuery(query);
  }, []);

  const products = useProductStore((state) => state.products);
  const productList = mounted ? products.filter((p) => !p.approvalStatus || p.approvalStatus === 'APPROVED') : [];

  const filteredProducts = useMemo(() => {
    const selectedName = MOCK_CATEGORIES.find((c) => c.slug === selectedCategory)?.name;
    return productList.filter((product) => {
      const categoryMatch =
        selectedCategory === 'all' ||
        (selectedName && product.category.toLowerCase() === selectedName.toLowerCase()) ||
        (selectedName && product.category.toLowerCase().includes(selectedName.toLowerCase()));
      const searchMatch =
        product.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.brand.toLowerCase().includes(searchQuery.toLowerCase());
      return categoryMatch && searchMatch;
    }).sort((a, b) => {
      if (sortBy === 'price-low') return (a.discountPrice || a.price) - (b.discountPrice || b.price);
      if (sortBy === 'price-high') return (b.discountPrice || b.price) - (a.discountPrice || a.price);
      if (sortBy === 'rating') return b.rating - a.rating;
      return (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0);
    });
  }, [productList, selectedCategory, searchQuery, sortBy]);

  const topRating = useMemo(
    () => Math.max(...productList.map((p) => p.rating), 0),
    [productList]
  );

  const handleReset = () => {
    setSelectedCategory('all');
    setSearchQuery('');
    setSortBy('featured');
  };

  return (
    <div className="noise relative min-h-screen bg-background flex flex-col">
      <Navbar onOpenAiAssistant={() => setIsAiOpen(true)} />
      <AiAssistantWidget isOpen={isAiOpen} onClose={() => setIsAiOpen(false)} />

      <main className="flex-1">
        <CatalogHero
          productCount={productList.length}
          categoryCount={MOCK_CATEGORIES.length}
          topRating={topRating}
          onOpenAiAssistant={() => setIsAiOpen(true)}
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
          {/* Toolbar */}
          <CatalogToolbar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            sortBy={sortBy}
            onSortChange={setSortBy}
            totalResults={filteredProducts.length}
            totalProducts={productList.length}
            onReset={handleReset}
          />

          {/* Category pills */}
          <div className="mt-5">
            <CategoryPills
              categories={MOCK_CATEGORIES}
              selected={selectedCategory}
              onChange={setSelectedCategory}
              allCount={productList.length}
            />
          </div>

          {/* Results meta */}
          <motion.div
            layout
            className="mt-6 mb-6 flex items-center justify-between"
          >
            <p className="text-[11px] uppercase tracking-[0.25em] text-slate-500 font-semibold">
              <AnimatePresence mode="wait">
                <motion.span
                  key={`${selectedCategory}-${sortBy}`}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.2 }}
                >
                  {selectedCategory === 'all'
                    ? 'Entire collection'
                    : MOCK_CATEGORIES.find((c) => c.slug === selectedCategory)?.name}
                </motion.span>
              </AnimatePresence>
            </p>
            <p className="text-[11px] text-slate-600">
              Sorted by{' '}
              <span className="text-slate-300 font-semibold">
                {sortBy === 'featured' ? 'Featured' : sortBy.replace('-', ': ').replace(/\b\w/g, (c) => c.toUpperCase())}
              </span>
            </p>
          </motion.div>

          {/* Grid */}
          {!mounted ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {Array.from({ length: 8 }).map((_, i) => (
                <ProductSkeleton key={i} />
              ))}
            </div>
          ) : filteredProducts.length > 0 ? (
            <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              <AnimatePresence mode="popLayout">
                {filteredProducts.map((prod) => (
                  <motion.div
                    key={prod.id}
                    layout
                    initial={{ opacity: 0, scale: 0.92, y: 16 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.92, y: 8 }}
                    transition={{ duration: 0.3, ease: [0.21, 0.47, 0.32, 0.98] }}
                  >
                    <ProductCard product={prod} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          ) : (
            <EmptyState onReset={handleReset} onOpenAiAssistant={() => setIsAiOpen(true)} />
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
