'use client';

import { motion } from 'framer-motion';
import { SearchX, Bot, RotateCcw } from 'lucide-react';
import MagneticButton from '../animations/MagneticButton';

interface EmptyStateProps {
  onReset: () => void;
  onOpenAiAssistant: () => void;
}

export default function EmptyState({ onReset, onOpenAiAssistant }: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="relative rounded-[2rem] glass-panel border border-white/10 overflow-hidden py-20 px-8 text-center"
    >
      <div className="absolute inset-0 bg-gradient-radial from-brand-600/10 via-transparent to-transparent pointer-events-none" />
      <motion.div
        animate={{ y: [0, -10, 0], rotate: [0, -3, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        className="w-20 h-20 mx-auto rounded-3xl glass-panel border border-white/10 flex items-center justify-center mb-6"
      >
        <SearchX className="w-9 h-9 text-slate-400" />
      </motion.div>

      <h3 className="font-display text-2xl font-bold text-white">
        Nothing matches <span className="font-serifAccent italic text-slate-300">that</span> — yet
      </h3>
      <p className="text-sm text-slate-400 mt-3 max-w-md mx-auto leading-relaxed">
        Our filters came up empty. But the AI assistant speaks your language — describe what
        you're after and let it hunt the catalog for you.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <MagneticButton
          onClick={onOpenAiAssistant}
          className="sheen relative flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-brand-600 to-accent-violet text-white font-display font-semibold text-sm shadow-glow-brand"
        >
          <Bot className="w-4 h-4 text-accent-cyan" /> Ask the AI Assistant
        </MagneticButton>
        <button
          onClick={onReset}
          className="flex items-center gap-2 px-6 py-3 rounded-2xl glass-panel border border-white/15 text-sm font-semibold text-slate-200 hover:border-brand-500/50 hover:text-white transition-all"
        >
          <RotateCcw className="w-4 h-4" /> Reset all filters
        </button>
      </div>
    </motion.div>
  );
}
