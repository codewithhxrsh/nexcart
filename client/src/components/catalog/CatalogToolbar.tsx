'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Search, SlidersHorizontal, ChevronDown, X, ArrowDownUp } from 'lucide-react';

interface CatalogToolbarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  sortBy: string;
  onSortChange: (value: string) => void;
  totalResults: number;
  totalProducts: number;
  onReset: () => void;
}

const sortOptions = [
  { value: 'featured', label: 'Featured first' },
  { value: 'price-low', label: 'Price: low to high' },
  { value: 'price-high', label: 'Price: high to low' },
  { value: 'rating', label: 'Highest rated' },
];

export default function CatalogToolbar({
  searchQuery,
  onSearchChange,
  sortBy,
  onSortChange,
  totalResults,
  totalProducts,
  onReset,
}: CatalogToolbarProps) {
  const hasFilters = searchQuery.trim().length > 0 || sortBy !== 'featured';

  return (
    <div className="sticky top-[4.35rem] z-40 pt-3">
      <div className="glass-panel rounded-2xl border border-white/10 shadow-card-float px-4 py-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        {/* Search */}
        <div className="relative flex-1 min-w-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by brand, title, or description..."
            className="w-full pl-11 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-brand-500/60 focus:ring-2 focus:ring-brand-500/20 transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Sort */}
        <div className="flex items-center gap-3">
          <div className="relative">
            <ArrowDownUp className="w-4 h-4 text-brand-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value)}
              className="appearance-none pl-10 pr-9 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs font-semibold text-white cursor-pointer focus:outline-none focus:border-brand-500/60 focus:ring-2 focus:ring-brand-500/20 transition-all"
            >
              {sortOptions.map((opt) => (
                <option key={opt.value} value={opt.value} className="bg-slate-900 text-white">
                  {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Result count */}
          <AnimatePresence mode="wait">
            <motion.div
              key={`${totalResults}-${hasFilters}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25 }}
              className="flex items-center gap-2 text-[11px] text-slate-400 whitespace-nowrap"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500" />
              <span>
                <strong className="text-white font-bold">{totalResults}</strong>
                <span className="hidden sm:inline"> of {totalProducts}</span>
              </span>
              {hasFilters && (
                <button
                  onClick={onReset}
                  className="px-2 py-1 rounded-lg bg-brand-500/15 border border-brand-500/30 text-brand-300 hover:bg-brand-500/25 hover:text-white transition-colors font-semibold"
                >
                  Reset
                </button>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
