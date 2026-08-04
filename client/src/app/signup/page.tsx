'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ShoppingBag, Lock, Mail, User, ArrowRight, Loader2, AlertCircle, MailCheck, Sparkles } from 'lucide-react';
import MagneticButton from '../../components/animations/MagneticButton';
import { useAuthStore } from '../../store/useAuthStore';

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const result = await useAuthStore.getState().signUp(name, email, password);
    setLoading(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    if (result.needsConfirmation) {
      setConfirmed(true);
      return;
    }
    router.push('/');
  };

  return (
    <div className="noise relative min-h-screen bg-background flex flex-col justify-center items-center px-4 py-12 overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-32 -right-24 w-[32rem] h-[32rem] rounded-full bg-accent-violet/20 blur-[130px] animate-orb-drift" />
        <div className="absolute bottom-[-10rem] left-[-6rem] w-[30rem] h-[30rem] rounded-full bg-brand-600/20 blur-[130px] animate-orb-drift [animation-delay:-8s]" />
        <div className="absolute inset-0 bg-grid-faint bg-[size:52px_52px] [mask-image:radial-gradient(ellipse_at_center,#000_30%,transparent_75%)]" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex items-center gap-3 mb-8"
      >
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-accent-violet flex items-center justify-center shadow-lg shadow-brand-500/30">
          <ShoppingBag className="w-5 h-5 text-white" />
        </div>
        <span className="font-display text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-brand-500 tracking-tight">
          NexCart<span className="text-accent-cyan">.AI</span>
        </span>
      </motion.div>

      {confirmed ? (
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.6, ease: [0.21, 0.47, 0.32, 0.98] }}
          className="w-full max-w-md p-8 rounded-[2rem] glass-panel border border-white/10 shadow-card-float text-center space-y-4"
        >
          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            className="w-16 h-16 mx-auto rounded-3xl bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center"
          >
            <MailCheck className="w-8 h-8 text-emerald-400" />
          </motion.div>
          <h2 className="font-display text-2xl font-bold text-white">
            Check your <span className="font-serifAccent italic text-emerald-300">inbox</span>
          </h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            We sent a confirmation link to <strong className="text-white">{email}</strong>. Click it
            to activate your account, then sign in to start exploring.
          </p>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 mt-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-brand-600 to-accent-violet text-white font-display font-semibold text-sm shadow-glow-brand"
          >
            Go to Sign In <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.6, ease: [0.21, 0.47, 0.32, 0.98], delay: 0.1 }}
          className="w-full max-w-md p-8 rounded-[2rem] glass-panel border border-white/10 shadow-card-float space-y-6"
        >
          <div className="text-center">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-500/15 border border-brand-500/25 text-[10px] font-bold uppercase tracking-wider text-brand-300 mb-3">
              <Sparkles className="w-3 h-3 text-accent-cyan" /> AI-personalized from day one
            </div>
            <h2 className="font-display text-2xl font-bold text-white">
              Create your <span className="font-serifAccent italic text-slate-300">account</span>
            </h2>
            <p className="mt-1.5 text-xs text-slate-400">
              Unlock AI recommendations, wishlists and order tracking
            </p>
          </div>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-start gap-2.5 px-4 py-3 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs leading-relaxed"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Full Name</label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Mercer"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-brand-500/60 focus:ring-2 focus:ring-brand-500/20 transition-all"
                />
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Email Address</label>
              <div className="relative">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@example.com"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-brand-500/60 focus:ring-2 focus:ring-brand-500/20 transition-all"
                />
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Password</label>
              <div className="relative">
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-brand-500/60 focus:ring-2 focus:ring-brand-500/20 transition-all"
                />
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <MagneticButton
              type="submit"
              disabled={loading}
              className="sheen relative w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-gradient-to-r from-brand-600 to-accent-violet text-white font-display font-semibold text-sm shadow-glow-brand hover:shadow-glow-violet transition-all disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Creating account...
                </>
              ) : (
                <>
                  Create Free Account <ArrowRight className="w-4 h-4" />
                </>
              )}
            </MagneticButton>
          </form>

          <div className="pt-1 text-center text-xs text-slate-400">
            Already have an account?{' '}
            <Link href="/login" className="text-brand-300 font-bold hover:text-white transition-colors">
              Sign In
            </Link>
          </div>
        </motion.div>
      )}
    </div>
  );
}
