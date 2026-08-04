'use client';

import { Sparkles, ThumbsUp, ThumbsDown, ShieldCheck } from 'lucide-react';

interface ReviewSentimentProps {
  pros: string[];
  cons: string[];
  summary: string;
}

export default function ReviewSentiment({ pros, cons, summary }: ReviewSentimentProps) {
  return (
    <div className="p-6 rounded-3xl glass-panel border border-brand-500/30 space-y-5 bg-slate-900/60 shadow-2xl">
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-brand-500/20 flex items-center justify-center border border-brand-500/40">
            <Sparkles className="w-4 h-4 text-accent-cyan animate-pulse" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white">AI Verified Buyer Insights</h4>
            <p className="text-[11px] text-slate-400">Aggregated from 140+ verified customer purchases</p>
          </div>
        </div>
        <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold flex items-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5" /> 96% Positive Verdict
        </span>
      </div>

      <p className="text-xs text-slate-200 leading-relaxed font-medium bg-white/5 p-3 rounded-2xl border border-white/5">
        &ldquo;{summary}&rdquo;
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
        {/* Pros */}
        <div className="p-4 rounded-2xl bg-emerald-950/20 border border-emerald-500/20 space-y-2">
          <h5 className="text-xs font-extrabold text-emerald-400 flex items-center gap-1.5 uppercase tracking-wide">
            <ThumbsUp className="w-3.5 h-3.5" /> Top Highlights
          </h5>
          <ul className="space-y-1.5 text-xs text-slate-300">
            {pros.map((pro, index) => (
              <li key={index} className="flex items-start gap-2">
                <span className="text-emerald-400 font-bold">•</span>
                <span>{pro}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Cons */}
        <div className="p-4 rounded-2xl bg-rose-950/20 border border-rose-500/20 space-y-2">
          <h5 className="text-xs font-extrabold text-rose-400 flex items-center gap-1.5 uppercase tracking-wide">
            <ThumbsDown className="w-3.5 h-3.5" /> Keep In Mind
          </h5>
          <ul className="space-y-1.5 text-xs text-slate-300">
            {cons.map((con, index) => (
              <li key={index} className="flex items-start gap-2">
                <span className="text-rose-400 font-bold">•</span>
                <span>{con}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
