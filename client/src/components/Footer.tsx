import Link from 'next/link';
import { ShoppingBag, Sparkles, Github, Twitter, Linkedin, Mail } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-surface-border glass-panel bg-slate-950/80 pt-12 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {/* Brand Col */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-600 to-accent-violet flex items-center justify-center shadow-lg shadow-brand-500/30">
                <ShoppingBag className="w-4 h-4 text-white" />
              </div>
              <span className="font-display text-lg font-bold text-white tracking-tight">
                NexCart<span className="text-accent-cyan">.AI</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              Production-grade AI-powered E-Commerce application with intelligent product suggestions, semantic intent search, and Stripe payment processing.
            </p>
            <div className="flex items-center gap-3">
              <a href="#" className="w-8 h-8 rounded-lg glass-card flex items-center justify-center text-slate-400 hover:text-white transition">
                <Github className="w-4 h-4" />
              </a>
              <a href="#" className="w-8 h-8 rounded-lg glass-card flex items-center justify-center text-slate-400 hover:text-white transition">
                <Twitter className="w-4 h-4" />
              </a>
              <a href="#" className="w-8 h-8 rounded-lg glass-card flex items-center justify-center text-slate-400 hover:text-white transition">
                <Linkedin className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-display text-xs font-semibold text-white uppercase tracking-wider mb-4">Shop & Explore</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li><Link href="/products" className="hover:text-white transition">All Products</Link></li>
              <li><Link href="/categories" className="hover:text-white transition">Categories</Link></li>
              <li><Link href="/products?featured=true" className="hover:text-white transition">Featured Electronics</Link></li>
              <li>
                <Link href="#" className="hover:text-accent-cyan transition flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> AI Smart Deals
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Support */}
          <div>
            <h4 className="font-display text-xs font-semibold text-white uppercase tracking-wider mb-4">Customer Care & Partners</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li><Link href="/orders" className="hover:text-white transition">Track Order</Link></li>
              <li><Link href="/wholeseller" className="hover:text-accent-cyan font-medium transition">Become a Wholeseller Partner</Link></li>
              <li><Link href="#" className="hover:text-white transition">Shipping & Returns</Link></li>
              <li><Link href="#" className="hover:text-white transition">Privacy Policy & Terms</Link></li>
            </ul>
          </div>

          {/* AI Newsletter */}
          <div>
            <h4 className="font-display text-xs font-semibold text-white uppercase tracking-wider mb-4">AI Deal Insider</h4>
            <p className="text-xs text-slate-400 mb-3">
              Subscribe for personalized AI price-drop alerts & curated deals.
            </p>
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <input
                  type="email"
                  placeholder="Enter email address..."
                  className="w-full pl-8 pr-3 py-2 rounded-xl glass-card text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
                />
                <Mail className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2.5" />
              </div>
              <button className="px-3.5 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-semibold transition">
                Join
              </button>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-surface-border text-center text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 NexCart AI Inc. Portfolio Project Showcase.</p>
          <div className="flex items-center gap-4">
            <span>Next.js 14</span> • <span>Express TS</span> • <span>Prisma PostgreSQL</span> • <span>OpenAI</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
