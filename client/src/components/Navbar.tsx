'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShoppingBag, Search, Sparkles, Heart, ShoppingCart, User, Menu, X, LogOut, LayoutDashboard, Building2, Camera } from 'lucide-react';
import { useCartStore } from '../store/useCartStore';
import { useWishlistStore } from '../store/useWishlistStore';
import { useAuthStore } from '../store/useAuthStore';
import { useWholesellerStore } from '../store/useWholesellerStore';
import { isAdminUser } from '../lib/admin';
import AiVisualSearchModal from './AiVisualSearchModal';

interface NavbarProps {
  onOpenAiAssistant?: () => void;
}

export default function Navbar({ onOpenAiAssistant }: NavbarProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isVisualSearchOpen, setIsVisualSearchOpen] = useState(false);

  const cartItems = useCartStore((state) => state.items);
  const wishlistItems = useWishlistStore((state) => state.items);
  const { user, logout } = useAuthStore();
  const isWholesellerApproved = useWholesellerStore((s) => s.isApprovedWholeseller);

  const isAdmin = isAdminUser(user);
  const isWholeseller = user && (user.role === 'WHOLESELLER' || isWholesellerApproved(user.email));

  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const wishlistCount = wishlistItems.length;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-50 glass-panel border-b border-surface-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-3 shrink-0 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-accent-violet flex items-center justify-center shadow-lg shadow-brand-500/30 group-hover:rotate-6 group-hover:scale-105 transition-transform">
              <ShoppingBag className="w-5 h-5 text-white" />
            </div>
            <span className="font-display text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-brand-500 tracking-tight">
              NexCart<span className="text-accent-cyan">.AI</span>
            </span>
          </Link>

          {/* Global Smart Search Form */}
          <form onSubmit={handleSearchSubmit} className="hidden md:flex flex-1 max-w-md relative">
            <div className="relative w-full">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products e.g. 'headphones'..."
                className="w-full pl-10 pr-28 py-2 rounded-full glass-card text-xs text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 border border-white/10 transition"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
              
              <button
                type="button"
                onClick={() => setIsVisualSearchOpen(true)}
                title="AI Visual Image Search"
                className="absolute right-20 top-1.5 p-1 rounded-full hover:bg-white/10 text-slate-400 hover:text-accent-cyan transition flex items-center gap-1"
              >
                <Camera className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={onOpenAiAssistant}
                className="absolute right-1.5 top-1 px-2.5 py-1 rounded-full bg-brand-600/80 hover:bg-brand-600 text-white text-[10px] font-semibold flex items-center gap-1 transition"
              >
                <Sparkles className="w-3 h-3 text-accent-cyan" /> Ask AI
              </button>
            </div>
          </form>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-7 text-xs font-medium text-slate-300">
          <Link href="/products" className="relative group py-1 hover:text-white transition-colors">
            Catalog
            <span className="absolute left-0 -bottom-0.5 h-px w-0 bg-gradient-to-r from-brand-500 to-accent-cyan transition-all duration-300 group-hover:w-full" />
          </Link>
          <Link href="/categories" className="relative group py-1 hover:text-white transition-colors">
            Categories
            <span className="absolute left-0 -bottom-0.5 h-px w-0 bg-gradient-to-r from-brand-500 to-accent-cyan transition-all duration-300 group-hover:w-full" />
          </Link>
          <Link href="/orders" className="relative group py-1 hover:text-white transition-colors">
            Orders
            <span className="absolute left-0 -bottom-0.5 h-px w-0 bg-gradient-to-r from-brand-500 to-accent-cyan transition-all duration-300 group-hover:w-full" />
          </Link>
          {isWholeseller && (
            <Link href="/wholeseller" className="relative group py-1 hover:text-white transition-colors flex items-center gap-1 text-accent-cyan font-semibold">
              <Building2 className="w-3.5 h-3.5" /> Partner Hub
            </Link>
          )}
          {isAdmin && (
            <Link href="/admin" className="relative group py-1 hover:text-white transition-colors flex items-center gap-1 text-brand-400 font-semibold">
              <LayoutDashboard className="w-3.5 h-3.5" /> Admin
            </Link>
          )}
          <button
            onClick={onOpenAiAssistant}
            className="flex items-center gap-1.5 text-accent-cyan hover:text-white font-semibold transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" /> AI Assistant
          </button>
        </nav>

        {/* Right User Actions */}
        <div className="flex items-center gap-3">
          {/* Wishlist Icon */}
          <Link
            href="/wishlist"
            className="relative p-2 rounded-xl glass-card text-slate-300 hover:text-white transition"
            aria-label="Wishlist"
          >
            <Heart className="w-5 h-5" />
            {wishlistCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4.5 h-4.5 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center shadow-md">
                {wishlistCount}
              </span>
            )}
          </Link>

          {/* Cart Icon */}
          <Link
            href="/cart"
            className="relative p-2 rounded-xl glass-card text-slate-300 hover:text-white transition"
            aria-label="Cart"
          >
            <ShoppingCart className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4.5 h-4.5 rounded-full bg-brand-500 text-white text-[10px] font-bold flex items-center justify-center shadow-md">
                {cartCount}
              </span>
            )}
          </Link>

          {/* User Account State */}
          {user ? (
            <div className="flex items-center gap-2">
              <Link
                href="/profile"
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl glass-card text-xs text-white border border-white/10 hover:border-brand-500/50 transition"
              >
                <div className="w-6 h-6 rounded-full bg-brand-600 text-white flex items-center justify-center font-bold text-[10px]">
                  {user.name.charAt(0)}
                </div>
                <span className="hidden sm:inline font-semibold">{user.name}</span>
              </Link>
              <button
                onClick={logout}
                className="p-2 rounded-xl glass-card text-slate-400 hover:text-rose-400 transition"
                title="Sign Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl glass-card text-xs text-slate-200 hover:text-white transition border border-white/10"
            >
              <User className="w-4 h-4 text-brand-500" /> Sign In
            </Link>
          )}

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-xl glass-card text-slate-300"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="lg:hidden glass-panel border-t border-surface-border px-4 pt-3 pb-6 flex flex-col gap-4">
          <form onSubmit={handleSearchSubmit} className="relative w-full">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products..."
              className="w-full pl-10 pr-4 py-2 rounded-xl glass-card text-xs text-white placeholder-slate-400 focus:outline-none"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
          </form>
          <Link href="/products" className="text-sm text-slate-200 py-1" onClick={() => setMobileMenuOpen(false)}>
            Catalog
          </Link>
          <Link href="/categories" className="text-sm text-slate-200 py-1" onClick={() => setMobileMenuOpen(false)}>
            Categories
          </Link>
          <Link href="/orders" className="text-sm text-slate-200 py-1" onClick={() => setMobileMenuOpen(false)}>
            Order History
          </Link>
          <Link href="/wishlist" className="text-sm text-slate-200 py-1" onClick={() => setMobileMenuOpen(false)}>
            Wishlist ({wishlistCount})
          </Link>
          {isWholeseller && (
            <Link href="/wholeseller" className="text-sm text-accent-cyan font-bold py-1" onClick={() => setMobileMenuOpen(false)}>
              Partner Hub
            </Link>
          )}
          {isAdmin && (
            <Link href="/admin" className="text-sm text-brand-400 font-bold py-1" onClick={() => setMobileMenuOpen(false)}>
              Admin Dashboard
            </Link>
          )}
          <button
            onClick={() => {
              setMobileMenuOpen(false);
              if (onOpenAiAssistant) onOpenAiAssistant();
            }}
            className="text-sm text-accent-cyan font-semibold py-1 flex items-center gap-2 text-left"
          >
            <Sparkles className="w-4 h-4" /> AI Shopping Assistant
          </button>
        </div>
      )}
      </header>

      <AiVisualSearchModal isOpen={isVisualSearchOpen} onClose={() => setIsVisualSearchOpen(false)} />
    </>
  );
}
