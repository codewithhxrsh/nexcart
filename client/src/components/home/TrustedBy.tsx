'use client';

import { motion } from 'framer-motion';
import { Sparkles, Cpu, AudioWaveform, Watch, Monitor, Lightbulb, Camera } from 'lucide-react';

const items = [
  { label: 'AuraSound', icon: AudioWaveform },
  { label: 'PulseFit', icon: Watch },
  { label: 'CyberTech', icon: Cpu },
  { label: 'Lumina', icon: Lightbulb },
  { label: 'VisionTech', icon: Camera },
  { label: 'NexCart AI', icon: Sparkles },
  { label: 'StudioCore', icon: Monitor },
  { label: 'Cortex Labs', icon: Cpu },
];

const MarqueeRow = () => (
  <div className="flex shrink-0 items-center gap-14 pr-14">
    {items.map((item) => (
      <div key={item.label} className="flex items-center gap-3 text-slate-500 hover:text-slate-200 transition-colors">
        <item.icon className="w-4 h-4" />
        <span className="font-display font-semibold tracking-wide text-sm whitespace-nowrap">{item.label}</span>
      </div>
    ))}
  </div>
);

export default function TrustedBy() {
  return (
    <section className="relative py-10 border-y border-white/5 bg-white/[0.015]">
      <motion.p
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        className="text-center text-[11px] uppercase tracking-[0.35em] text-slate-600 font-semibold mb-7"
      >
        Powering brands you already love
      </motion.p>
      <div className="marquee-mask overflow-hidden">
        <motion.div
          className="flex w-max"
          animate={{ x: ['0%', '-50%'] }}
          transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
        >
          <MarqueeRow />
          <MarqueeRow />
        </motion.div>
      </div>
    </section>
  );
}
