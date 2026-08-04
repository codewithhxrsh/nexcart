'use client';

import { motion } from 'framer-motion';
import { Headphones, Watch, Keyboard, Home, Camera, LayoutGrid } from 'lucide-react';
import { Category } from '../../types';

const icons: Record<string, React.ReactNode> = {
  audio: <Headphones className="w-3.5 h-3.5" />,
  wearables: <Watch className="w-3.5 h-3.5" />,
  computing: <Keyboard className="w-3.5 h-3.5" />,
  'smart-home': <Home className="w-3.5 h-3.5" />,
  camera: <Camera className="w-3.5 h-3.5" />,
};

interface CategoryPillsProps {
  categories: Category[];
  selected: string;
  onChange: (slug: string) => void;
  allCount: number;
}

export default function CategoryPills({ categories, selected, onChange, allCount }: CategoryPillsProps) {
  const pills = [
    { slug: 'all', name: 'All Products', icon: <LayoutGrid className="w-3.5 h-3.5" />, count: allCount },
    ...categories.map((cat) => ({
      slug: cat.slug,
      name: cat.name,
      icon: icons[cat.slug] ?? <LayoutGrid className="w-3.5 h-3.5" />,
      count: cat.productCount ?? 0,
    })),
  ];

  return (
    <div className="flex items-center gap-2.5 overflow-x-auto pb-2 -mb-2 scrollbar-none">
      {pills.map((pill) => {
        const isActive = selected === pill.slug;
        return (
          <motion.button
            key={pill.slug}
            layout
            whileTap={{ scale: 0.94 }}
            onClick={() => onChange(pill.slug)}
            className={`relative flex items-center gap-2 px-4 py-2.5 rounded-full border text-xs font-semibold whitespace-nowrap transition-colors duration-200 ${
              isActive
                ? 'text-white border-transparent'
                : 'text-slate-300 hover:text-white glass-panel border-white/10 hover:border-brand-500/40'
            }`}
          >
            {isActive && (
              <motion.span
                layoutId="activeCategoryPill"
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                className="absolute inset-0 rounded-full bg-gradient-to-r from-brand-600 via-brand-500 to-accent-violet shadow-glow-brand"
              />
            )}
            <span className={`relative z-10 ${isActive ? 'text-accent-cyan' : ''}`}>{pill.icon}</span>
            <span className="relative z-10">{pill.name}</span>
            <span
              className={`relative z-10 text-[10px] px-1.5 py-0.5 rounded-full transition-colors ${
                isActive ? 'bg-white/20 text-white' : 'bg-white/5 text-slate-500'
              }`}
            >
              {pill.count}
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}
