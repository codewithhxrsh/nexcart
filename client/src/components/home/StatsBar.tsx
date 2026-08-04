'use client';

import { useEffect, useRef, useState } from 'react';
import { animate, motion, useInView } from 'framer-motion';
import { Package, Star, HeartHandshake, Clock3 } from 'lucide-react';

function Counter({ value, suffix = '' }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const controls = animate(0, value, {
      duration: 1.8,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setDisplay(Math.round(v)),
    });
    return () => controls.stop();
  }, [inView, value]);

  return (
    <span ref={ref}>
      {display.toLocaleString()}
      {suffix}
    </span>
  );
}

const stats = [
  { icon: Package, value: 12000, suffix: '+', label: 'Orders delivered', color: 'text-brand-300' },
  { icon: Star, value: 4.9, decimals: 1, label: 'Average rating', color: 'text-amber-400' },
  { icon: HeartHandshake, value: 98, suffix: '%', label: 'Customer satisfaction', color: 'text-emerald-400' },
  { icon: Clock3, value: 24, suffix: '/7', label: 'AI assistance', color: 'text-accent-cyan' },
];

export default function StatsBar() {
  return (
    <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="relative rounded-[2.5rem] glass-panel border border-white/10 overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-radial from-brand-600/12 via-transparent to-transparent pointer-events-none" />
        <div className="relative grid grid-cols-2 lg:grid-cols-4 gap-y-10 gap-x-6 px-8 py-10">
          {stats.map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="w-11 h-11 mx-auto rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mb-4">
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
              </div>
              <p className="font-display text-3xl sm:text-4xl font-bold text-white">
                {stat.decimals ? (
                  <DecimalCounter value={stat.value} />
                ) : (
                  <Counter value={stat.value} suffix={stat.suffix} />
                )}
              </p>
              <p className="text-[11px] uppercase tracking-[0.2em] text-slate-500 mt-2">{stat.label}</p>
            </div>
          ))}
        </div>
      </motion.div>
    </section>
  );
}

function DecimalCounter({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const controls = animate(0, value, {
      duration: 1.8,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setDisplay(v),
    });
    return () => controls.stop();
  }, [inView, value]);

  return <span ref={ref}>{display.toFixed(1)}</span>;
}
