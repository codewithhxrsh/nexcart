'use client';

import { useState } from 'react';
import Link from 'next/link';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import AiAssistantWidget from '../../components/AiAssistantWidget';
import { User as UserIcon, Mail, Shield, Key, Package, Heart, LogOut, Check } from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';

export default function ProfilePage() {
  const [isAiOpen, setIsAiOpen] = useState(false);
  const { user, logout } = useAuthStore();
  const [saved, setSaved] = useState(false);

  const [formData, setFormData] = useState({
    name: user?.name || 'Alex Mercer',
    email: user?.email || 'alex@example.com',
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <Navbar onOpenAiAssistant={() => setIsAiOpen(true)} />
      <AiAssistantWidget isOpen={isAiOpen} onClose={() => setIsAiOpen(false)} />

      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
        {/* Profile Card Header */}
        <div className="mb-8 p-6 rounded-3xl glass-panel border border-surface-border flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-brand-600 to-accent-violet flex items-center justify-center text-white text-2xl font-black shadow-lg shadow-brand-500/30">
              {formData.name.charAt(0)}
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-white">{formData.name}</h1>
              <p className="text-xs text-slate-400">{formData.email}</p>
              <span className="mt-1 inline-block px-2.5 py-0.5 rounded-full bg-brand-500/20 text-brand-300 text-[10px] font-bold">
                VIP Customer Account
              </span>
            </div>
          </div>

          <button
            onClick={logout}
            className="px-4 py-2 rounded-xl glass-card text-slate-300 hover:text-rose-400 text-xs font-semibold flex items-center gap-2 border border-white/10 transition"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>

        {/* Quick Links Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          <Link
            href="/orders"
            className="p-5 rounded-2xl glass-card border border-white/10 flex items-center justify-between hover:border-brand-500/40 transition"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-brand-500/10 text-brand-500 flex items-center justify-center">
                <Package className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">Order History</h4>
                <p className="text-xs text-slate-400">View past orders and tracking</p>
              </div>
            </div>
          </Link>

          <Link
            href="/wishlist"
            className="p-5 rounded-2xl glass-card border border-white/10 flex items-center justify-between hover:border-rose-500/40 transition"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-500 flex items-center justify-center">
                <Heart className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">Saved Wishlist</h4>
                <p className="text-xs text-slate-400">Manage favorited electronics</p>
              </div>
            </div>
          </Link>
        </div>

        {/* Account Details Form */}
        <div className="p-6 rounded-3xl glass-panel border border-surface-border space-y-6">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <UserIcon className="w-5 h-5 text-brand-500" /> Account Settings
          </h3>

          <form onSubmit={handleSave} className="space-y-4 text-xs">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Full Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl glass-card text-white border border-white/10 focus:outline-none focus:ring-1 focus:ring-brand-500"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Email Address</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl glass-card text-white border border-white/10 focus:outline-none focus:ring-1 focus:ring-brand-500"
              />
            </div>

            <button
              type="submit"
              className={`px-5 py-2.5 rounded-xl font-bold text-xs transition flex items-center gap-2 shadow-lg ${
                saved ? 'bg-emerald-600 text-white' : 'bg-brand-600 hover:bg-brand-500 text-white shadow-brand-500/20'
              }`}
            >
              {saved ? (
                <>
                  <Check className="w-4 h-4" /> Changes Saved
                </>
              ) : (
                'Save Profile Updates'
              )}
            </button>
          </form>
        </div>
      </main>

      <Footer />
    </div>
  );
}
