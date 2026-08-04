'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { Bot, Sparkles, ScanText, ShieldCheck, ArrowRight, MessageSquareText, Check, X, TrendingUp } from 'lucide-react';

interface AiBentoProps {
  onOpenAiAssistant: () => void;
}

const reveal = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.21, 0.47, 0.32, 0.98] as const } },
};

export default function AiBento({ onOpenAiAssistant }: AiBentoProps) {
  return (
    <section className="relative py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-14"
        >
          <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.3em] text-accent-cyan">
            <Sparkles className="w-4 h-4" /> The intelligence layer
          </span>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-white mt-4">
            A store that <span className="font-serifAccent italic text-slate-300">understands</span> you
          </h2>
          <p className="text-slate-400 max-w-xl mx-auto mt-4 text-sm sm:text-base">
            Not just a catalogue — a shopping companion that parses intent, distills reviews,
            and guides every click.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-6 gap-5">
          {/* Chat assistant — large */}
          <motion.div
            variants={reveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            className="md:col-span-4 relative rounded-3xl glass-panel border border-brand-500/20 p-7 overflow-hidden group hover:border-brand-500/40 transition-colors"
          >
            <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-brand-600/20 blur-[80px] group-hover:bg-brand-500/30 transition-colors duration-700" />
            <div className="relative flex flex-col sm:flex-row sm:items-center gap-6">
              <div className="flex-1">
                <div className="w-12 h-12 rounded-2xl bg-brand-500/15 border border-brand-500/25 flex items-center justify-center mb-5">
                  <Bot className="w-6 h-6 text-brand-300" />
                </div>
                <h3 className="font-display text-xl font-bold text-white">AI Shopping Assistant</h3>
                <p className="text-xs text-slate-400 mt-2 leading-relaxed max-w-sm">
                  Type it the way you'd say it. <em className="text-slate-300 not-italic font-semibold">"Find me gym headphones under $250"</em> — instantly parsed into real
                  database intent.
                </p>
                <button
                  onClick={onOpenAiAssistant}
                  className="mt-5 group/btn sheen inline-flex items-center gap-2 text-xs font-bold text-accent-cyan hover:text-white transition-colors"
                >
                  Try it now
                  <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform" />
                </button>
              </div>

              {/* Mini chat mockup */}
              <div className="flex-1 space-y-3">
                <div className="flex justify-start">
                  <div className="max-w-[85%] px-4 py-2.5 rounded-2xl rounded-tl-sm bg-slate-800/70 border border-white/10 text-xs text-slate-200">
                    👋 Find me noise-cancelling headphones under $250
                  </div>
                </div>
                <div className="flex justify-end">
                  <div className="max-w-[90%] px-4 py-3 rounded-2xl rounded-tr-sm bg-gradient-to-r from-brand-600/60 to-accent-violet/60 border border-brand-500/30 text-xs text-white shadow-glow-brand">
                    <div className="flex items-center gap-1.5 mb-2">
                      <Sparkles className="w-3 h-3 text-accent-cyan" /> Recommended for you
                    </div>
                    <p className="font-semibold">AuraSound Pro ANC — $249.99</p>
                    <p className="text-[11px] text-slate-300 mt-0.5">4.8★ · 40h battery · Top match</p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Pros/Cons insights */}
          <motion.div
            variants={reveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            className="md:col-span-2 relative rounded-3xl glass-panel border border-accent-violet/20 p-6 group hover:border-accent-violet/40 transition-colors"
          >
            <div className="w-12 h-12 rounded-2xl bg-accent-violet/15 border border-accent-violet/25 flex items-center justify-center mb-4">
              <ScanText className="w-6 h-6 text-accent-violet" />
            </div>
            <h3 className="font-display text-lg font-bold text-white">Insight Engine</h3>
            <p className="text-[11px] text-slate-400 mt-2 leading-relaxed">
              500+ reviews distilled into instant pros & cons on every product.
            </p>
            <div className="mt-4 space-y-2">
              <div className="flex items-start gap-2 text-[11px] text-slate-300">
                <Check className="w-3.5 h-3.5 text-emerald-400 mt-0.5 shrink-0" /> Exceptional ANC
              </div>
              <div className="flex items-start gap-2 text-[11px] text-slate-300">
                <Check className="w-3.5 h-3.5 text-emerald-400 mt-0.5 shrink-0" /> 40h battery life
              </div>
              <div className="flex items-start gap-2 text-[11px] text-slate-400">
                <X className="w-3.5 h-3.5 text-rose-400 mt-0.5 shrink-0" /> Bulky case
              </div>
            </div>
          </motion.div>

          {/* Recommendations */}
          <motion.div
            variants={reveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            className="md:col-span-2 relative rounded-3xl glass-panel border border-emerald-500/20 p-6 group hover:border-emerald-500/40 transition-colors"
          >
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center mb-4">
              <TrendingUp className="w-6 h-6 text-emerald-400" />
            </div>
            <h3 className="font-display text-lg font-bold text-white">Contextual Picks</h3>
            <p className="text-[11px] text-slate-400 mt-2 leading-relaxed">
              Recommendations evolve with every view, search and purchase.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {['Smartwatch', '4K Webcam', 'RGB Keyboard'].map((tag) => (
                <span key={tag} className="px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-[10px] font-semibold text-slate-300 group-hover:border-emerald-500/30 transition-colors">
                  {tag}
                </span>
              ))}
            </div>
          </motion.div>

          {/* Payments & admin */}
          <motion.div
            variants={reveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            className="md:col-span-4 relative rounded-3xl glass-panel border border-cyan-500/20 p-7 group hover:border-cyan-500/40 transition-colors overflow-hidden"
          >
            <div className="absolute -bottom-24 -left-20 w-72 h-72 rounded-full bg-accent-cyan/15 blur-[90px] group-hover:bg-accent-cyan/25 transition-colors duration-700" />
            <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
              <div className="flex items-center gap-5">
                <div className="w-12 h-12 rounded-2xl bg-accent-cyan/15 border border-accent-cyan/25 flex items-center justify-center">
                  <ShieldCheck className="w-6 h-6 text-accent-cyan" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-white">Enterprise-Grade Backbone</h3>
                  <p className="text-xs text-slate-400 mt-1.5 leading-relaxed max-w-md">
                    JWT auth, encrypted Stripe checkout, live order timelines, and an executive
                    admin portal with real-time analytics.
                  </p>
                </div>
              </div>
              <div className="flex flex-col gap-2.5 shrink-0">
                {['Payment Secured', 'Order Confirmed', 'In Transit'].map((step, i) => (
                  <div key={step} className="flex items-center gap-2.5">
                    <div className={`w-2 h-2 rounded-full ${i === 0 ? 'bg-emerald-400 animate-pulse-soft' : i === 1 ? 'bg-brand-400' : 'bg-slate-600'}`} />
                    <span className="text-[11px] text-slate-300">{step}</span>
                    {i < 2 && <span className="w-6 h-px bg-slate-700 ml-1" />}
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
