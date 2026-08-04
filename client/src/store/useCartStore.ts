import { create } from 'zustand';
import { Product } from '../types';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

export interface CartItemStore {
  product: Product;
  quantity: number;
}

interface CartState {
  items: CartItemStore[];
  couponCode: string;
  discountPercent: number;
  addItem: (product: Product, quantity?: number) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  applyCoupon: (code: string) => boolean;
  applyCouponFromDb: (code: string) => Promise<{ ok: boolean; percent?: number; error?: string }>;
  clearCart: () => void;
  getSubtotal: () => number;
  getTotal: () => number;
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  couponCode: '',
  discountPercent: 0,

  addItem: (product, quantity = 1) => {
    set((state) => {
      const existing = state.items.find((item) => item.product.id === product.id);
      if (existing) {
        return {
          items: state.items.map((item) =>
            item.product.id === product.id
              ? { ...item, quantity: item.quantity + quantity }
              : item
          ),
        };
      }
      return { items: [...state.items, { product, quantity }] };
    });
  },

  removeItem: (productId) => {
    set((state) => ({
      items: state.items.filter((item) => item.product.id !== productId),
    }));
  },

  updateQuantity: (productId, quantity) => {
    set((state) => ({
      items: state.items.map((item) =>
        item.product.id === productId ? { ...item, quantity: Math.max(1, quantity) } : item
      ),
    }));
  },

  applyCoupon: (code) => {
    try {
      const { useCouponStore } = require('./useCouponStore');
      const state = useCouponStore.getState();
      const clean = code.trim().toUpperCase();

      if (state.deletedCouponIds.some((d: string) => String(d).toUpperCase() === clean)) {
        return false;
      }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const found = state.coupons.find(
        (c: any) => c.code === clean && c.status === 'ACTIVE' && !state.deletedCouponIds.includes(c.id) && !state.deletedCouponIds.includes(c.code)
      );
      if (found) {
        set({ couponCode: clean, discountPercent: found.discountPercent });
        return true;
      }
    } catch (e) {
      console.error('Error checking coupon store:', e);
    }
    return false;
  },

  applyCouponFromDb: async (code) => {
    const { useCouponStore } = await import('./useCouponStore');
    const result = await useCouponStore.getState().validateCoupon(code);
    if (result.ok && result.percent) {
      set({ couponCode: code.trim().toUpperCase(), discountPercent: result.percent });
      return { ok: true, percent: result.percent };
    }
    return { ok: false, error: result.error || 'Invalid or expired promo code' };
  },

  clearCart: () => set({ items: [], couponCode: '', discountPercent: 0 }),

  getSubtotal: () => {
    return get().items.reduce(
      (acc, item) => acc + (item.product.discountPrice || item.product.price) * item.quantity,
      0
    );
  },

  getTotal: () => {
    const subtotal = get().getSubtotal();
    const discount = (subtotal * get().discountPercent) / 100;
    const shipping = subtotal > 150 ? 0 : 15;
    return subtotal - discount + shipping;
  },
}));
