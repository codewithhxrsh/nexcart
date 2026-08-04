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
    if (code.toUpperCase() === 'NEXAI10') {
      set({ couponCode: code.toUpperCase(), discountPercent: 10 });
      return true;
    }
    return false;
  },

  applyCouponFromDb: async (code) => {
    const normalized = code.trim().toUpperCase();
    if (!normalized) return { ok: false, error: 'Enter a coupon code' };

    // Validate against the live `coupons` table
    if (isSupabaseConfigured) {
      const { data } = await supabase
        .from('coupons')
        .select('discount_percent, expiry_date, is_active')
        .eq('code', normalized)
        .maybeSingle();
      if (data && data.is_active) {
        const notExpired = !data.expiry_date || new Date(data.expiry_date) > new Date();
        if (notExpired) {
          const percent = Number(data.discount_percent);
          set({ couponCode: normalized, discountPercent: percent });
          return { ok: true, percent };
        }
        return { ok: false, error: 'This coupon has expired' };
      }
    }

    // Offline fallback
    if (normalized === 'NEXAI10') {
      set({ couponCode: normalized, discountPercent: 10 });
      return { ok: true, percent: 10 };
    }

    return { ok: false, error: 'Invalid or inactive coupon code' };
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
