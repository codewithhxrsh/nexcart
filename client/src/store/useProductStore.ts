import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Product } from '../types';
import { MOCK_PRODUCTS } from '../data/mockData';
import { supabase, mapProduct, isSupabaseConfigured } from '../lib/supabase';

const INITIAL_PRODUCTS: Product[] = MOCK_PRODUCTS.map((p) => ({
  ...p,
  approvalStatus: 'APPROVED' as const,
}));

interface ProductState {
  products: Product[];
  loading: boolean;
  supabaseConnected: boolean;
  fetchProducts: () => Promise<void>;
  addProduct: (product: Product) => void;
  updateProduct: (id: string, updatedFields: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  approveProduct: (id: string) => void;
  rejectProduct: (id: string) => void;
  resetToDefault: () => void;
}

export const useProductStore = create<ProductState>()(
  persist(
    (set) => ({
      products: INITIAL_PRODUCTS,
      loading: false,
      supabaseConnected: false,

      fetchProducts: async () => {
        if (!isSupabaseConfigured) return;
        set({ loading: true });
        const { data, error } = await supabase.from('products').select('*');
        if (!error && data && data.length > 0) {
          set({
            products: data.map(mapProduct),
            supabaseConnected: true,
            loading: false,
          });
        } else {
          set({ loading: false, supabaseConnected: false });
        }
      },

      addProduct: (newProduct: Product) =>
        set((state) => ({
          products: [newProduct, ...state.products],
        })),

      updateProduct: (id: string, updatedFields: Partial<Product>) =>
        set((state) => ({
          products: state.products.map((prod) =>
            prod.id === id ? { ...prod, ...updatedFields } : prod
          ),
        })),

      deleteProduct: (id: string) =>
        set((state) => ({
          products: state.products.filter((prod) => prod.id !== id),
        })),

      approveProduct: (id: string) =>
        set((state) => ({
          products: state.products.map((prod) =>
            prod.id === id ? { ...prod, approvalStatus: 'APPROVED' } : prod
          ),
        })),

      rejectProduct: (id: string) =>
        set((state) => ({
          products: state.products.map((prod) =>
            prod.id === id ? { ...prod, approvalStatus: 'REJECTED' } : prod
          ),
        })),

      resetToDefault: () => set({ products: INITIAL_PRODUCTS }),
    }),
    {
      name: 'nexai-product-storage-v2',
    }
  )
);
