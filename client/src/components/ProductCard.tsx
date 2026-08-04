'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, ShoppingCart, Heart, Sparkles, Check } from 'lucide-react';
import { Product } from '../types';
import { formatPrice } from '../lib/utils';
import { useCartStore } from '../store/useCartStore';
import { useWishlistStore } from '../store/useWishlistStore';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [added, setAdded] = useState(false);

  const addItem = useCartStore((state) => state.addItem);
  const { toggleWishlist, isInWishlist } = useWishlistStore();
  const isWished = isInWishlist(product.id);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    addItem(product, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    toggleWishlist(product);
  };

  return (
    <motion.div
      whileHover={{ y: -6, scale: 1.01 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="group relative rounded-3xl glass-card border border-surface-border overflow-hidden flex flex-col justify-between transition-shadow duration-300 hover:border-brand-500/40 hover:shadow-2xl hover:shadow-brand-500/10"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Top Image Box */}
      <div className="relative aspect-square w-full overflow-hidden bg-slate-900/80">
        <Image
          src={isHovered && product.images[1] ? product.images[1] : product.images[0]}
          alt={product.title}
          fill
          className="object-cover transition-transform duration-700 group-hover:scale-105"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />

        {/* Top Badges Overlay */}
        <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between z-10">
          {product.discountPrice ? (
            <span className="px-3 py-1 rounded-full bg-rose-500/90 text-white text-[10px] font-extrabold tracking-wider uppercase shadow-lg shadow-rose-500/20 backdrop-blur-md">
              Save {formatPrice(product.price - product.discountPrice)}
            </span>
          ) : product.isFeatured ? (
            <span className="px-3 py-1 rounded-full bg-brand-600/90 text-white text-[10px] font-extrabold tracking-wider uppercase flex items-center gap-1 shadow-lg shadow-brand-500/30 backdrop-blur-md">
              <Sparkles className="w-3 h-3 text-accent-cyan animate-pulse" /> Featured
            </span>
          ) : (
            <div />
          )}

          {/* Wishlist Button */}
          <motion.button
            whileTap={{ scale: 0.85 }}
            onClick={handleWishlist}
            className={`w-9 h-9 rounded-full glass-panel flex items-center justify-center transition-all ${
              isWished ? 'text-rose-500 bg-rose-500/20 border-rose-500/40' : 'text-slate-400 hover:text-white border-white/10'
            }`}
            aria-label="Add to Wishlist"
          >
            <Heart className={`w-4 h-4 ${isWished ? 'fill-current' : ''}`} />
          </motion.button>
        </div>

        {/* AI Insight Floating Overlay */}
        {product.aiSummary && (
          <div className="absolute bottom-3 left-3 right-3 p-2.5 rounded-2xl glass-panel border border-brand-500/30 text-[11px] text-slate-100 flex items-center gap-2 shadow-xl backdrop-blur-xl">
            <div className="w-5 h-5 rounded-lg bg-brand-500/20 flex items-center justify-center shrink-0">
              <Sparkles className="w-3 h-3 text-accent-cyan animate-spin" />
            </div>
            <span className="truncate font-medium">{product.aiSummary}</span>
          </div>
        )}
      </div>

      {/* Card Info Section */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span className="font-bold text-brand-400 uppercase tracking-wide text-[10px]">{product.brand}</span>
            <div className="flex items-center gap-1 text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded-full border border-amber-400/20">
              <Star className="w-3 h-3 fill-amber-400" />
              <span className="font-bold text-[11px]">{product.rating}</span>
              <span className="text-slate-500 text-[10px]">({product.reviewCount})</span>
            </div>
          </div>

          <Link href={`/products/${product.id}`} className="group-hover:text-brand-400 transition-colors">
            <h3 className="text-base font-bold text-white line-clamp-1 leading-snug">
              {product.title}
            </h3>
          </Link>

          <p className="mt-1.5 text-xs text-slate-400 line-clamp-2 leading-relaxed">
            {product.description}
          </p>
        </div>

        {/* Price & Action Button */}
        <div className="mt-5 pt-3.5 border-t border-white/5 flex items-center justify-between gap-2">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-extrabold text-white">
                {formatPrice(product.discountPrice || product.price)}
              </span>
              {product.discountPrice && (
                <span className="text-xs text-slate-500 line-through">
                  {formatPrice(product.price)}
                </span>
              )}
            </div>
            <span className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> In Stock ({product.stock})
            </span>
          </div>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.93 }}
            onClick={handleAddToCart}
            className={`px-4 py-2.5 rounded-2xl font-bold text-xs transition-all duration-200 flex items-center gap-1.5 shadow-xl ${
              added
                ? 'bg-emerald-600 text-white shadow-emerald-500/30'
                : 'bg-gradient-to-r from-brand-600 to-accent-violet text-white hover:opacity-95 shadow-brand-500/25'
            }`}
          >
            <AnimatePresence mode="wait">
              {added ? (
                <motion.span
                  key="added"
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  className="flex items-center gap-1"
                >
                  <Check className="w-4 h-4" /> Added
                </motion.span>
              ) : (
                <motion.span
                  key="add"
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  className="flex items-center gap-1"
                >
                  <ShoppingCart className="w-4 h-4" /> Add
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}
