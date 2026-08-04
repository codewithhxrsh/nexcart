'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { BellRing, Mail, Check, Sparkles } from 'lucide-react';
import MagneticButton from '../animations/MagneticButton';

export default function NewsletterCta() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
  };

  return (
    <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
      <motion.div
        initial={{ opacity: 0, y: 32 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.7 }}
        className="relative rounded-[2.5rem] overflow-hidden p-10 sm:p-14 text-center border border-white/10"
      >
        {/* Gradient backdrop */}
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-brand-700/40 via-accent-violet/25 to-accent-cyan/20 animate-gradient-x bg-[length:200%_200%]" />
        <div className="absolute inset-0 -z-10 bg-grid-faint bg-[size:44px_44px] opacity-40 [mask-image:radial-gradient(ellipse_at_center,#000_30%,transparent_75%)]" />

        <motion.div
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          className="w-16 h-16 mx-auto rounded-3xl bg-white/10 border border-white/20 backdrop-blur-md flex items-center justify-center mb-6"
        >
          <BellRing className="w-8 h-8 text-white" />
        </motion.div>

        <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">
          Never miss an <span className="font-serifAccent italic text-accent-cyan">AI deal</span>
        </h2>
        <p className="text-sm sm:text-base text-slate-300/90 max-w-lg mx-auto mt-3">
          Join the insider list for personalized price-drop alerts and curated drops — straight
          to your inbox, zero spam.
        </p>

        {subscribed ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center gap-2 mt-8 px-6 py-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 font-semibold text-sm"
          >
            <Check className="w-4 h-4" /> You're in! Welcome to the AI deal insider list.
          </motion.div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 max-w-lg mx-auto">
            <div className="relative flex-1 w-full">
              <Mail className="w-4 h-4 text-white/50 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-white/10 border border-white/20 text-white text-sm placeholder:text-white/40 focus:outline-none focus:border-accent-cyan/60 focus:bg-white/15 backdrop-blur-md transition-all"
              />
            </div>
            <MagneticButton
              type="submit"
              className="w-full sm:w-auto px-7 py-3.5 rounded-2xl font-display font-semibold text-sm bg-white text-background hover:bg-white/90 transition-colors flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-brand-600" /> Join Insiders
            </MagneticButton>
          </form>
        )}

        <p className="text-[11px] text-white/40 mt-4">
          Join 12,000+ shoppers · Unsubscribe anytime
        </p>
      </motion.div>
    </section>
  );
}
