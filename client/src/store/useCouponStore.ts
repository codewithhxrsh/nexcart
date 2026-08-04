import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { Coupon } from '../types';

const INITIAL_COUPONS: Coupon[] = [
  { id: '1', code: 'NEXAI10', discountPercent: 10, status: 'ACTIVE', usedCount: 142 },
  { id: '2', code: 'SUMMER20', discountPercent: 20, status: 'ACTIVE', usedCount: 88 },
  { id: '3', code: 'WELCOME5', discountPercent: 5, status: 'EXPIRED', usedCount: 310 },
];

interface CouponState {
  coupons: Coupon[];
  deletedCouponIds: string[];
  loading: boolean;
  error: string | null;
  fetchCoupons: () => Promise<Coupon[]>;
  addCoupon: (code: string, discountPercent: number) => Promise<{ success: boolean; error?: string }>;
  deleteCoupon: (id: string) => Promise<{ success: boolean; error?: string }>;
  validateCoupon: (code: string) => Promise<{ ok: boolean; percent?: number; error?: string }>;
}

export const useCouponStore = create<CouponState>()(
  persist(
    (set, get) => ({
      coupons: INITIAL_COUPONS,
      deletedCouponIds: [],
      loading: false,
      error: null,

      fetchCoupons: async () => {
        set({ loading: true, error: null });
        let dbCoupons: Coupon[] = [];
        if (isSupabaseConfigured) {
          const { data, error } = await supabase
            .from('coupons')
            .select('*')
            .order('created_at', { ascending: false });

          if (!error && data) {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            dbCoupons = data.map((d: any) => ({
              id: String(d.id || `cpn-${d.code}`),
              code: String(d.code).toUpperCase(),
              discountPercent: Number(d.discount_percent || d.discountPercent || 10),
              status: d.is_active === false ? 'EXPIRED' : 'ACTIVE',
              usedCount: Number(d.used_count || 0),
            }));
          }
        }

        const currentLocal = get().coupons || [];
        const deletedIds = (get().deletedCouponIds || []).map((d) => String(d).toUpperCase());

        // Merge DB coupons into local state without re-injecting deleted items
        const rawCombined = [
          ...currentLocal,
          ...dbCoupons.filter((db) => !currentLocal.some((lc) => lc.code.toUpperCase() === db.code.toUpperCase())),
        ];

        const finalCoupons = rawCombined.filter(
          (c) => !deletedIds.includes(String(c.id).toUpperCase()) && !deletedIds.includes(String(c.code).toUpperCase())
        );

        set({ coupons: finalCoupons, loading: false });
        return finalCoupons;
      },

      addCoupon: async (code, discountPercent) => {
        const cleanCode = code.trim().toUpperCase();
        if (!cleanCode) return { success: false, error: 'Coupon code cannot be empty' };

        const newCoupon: Coupon = {
          id: `cpn-${cleanCode}-${Date.now()}`,
          code: cleanCode,
          discountPercent: discountPercent || 10,
          status: 'ACTIVE',
          usedCount: 0,
        };

        if (isSupabaseConfigured) {
          const { error } = await supabase
            .from('coupons')
            .upsert({
              code: cleanCode,
              discount_percent: discountPercent,
              is_active: true,
            }, { onConflict: 'code' })
            .select();
          if (error) {
            console.error('Error inserting coupon in Supabase:', error);
          }
        }

        set((state) => ({
          coupons: [newCoupon, ...state.coupons.filter((c) => c.code.toUpperCase() !== cleanCode)],
          deletedCouponIds: state.deletedCouponIds.filter(
            (id) => String(id).toUpperCase() !== newCoupon.id.toUpperCase() && String(id).toUpperCase() !== cleanCode
          ),
        }));

        return { success: true };
      },

      deleteCoupon: async (id) => {
        const cleanId = String(id).toUpperCase();
        const currentCoupons = get().coupons || [];

        const couponToDelete = currentCoupons.find((c) => {
          const cId = String(c.id).toUpperCase();
          const cCode = String(c.code).toUpperCase();
          return (
            cId === cleanId ||
            cCode === cleanId ||
            cId.replace('CPN-', '') === cleanId.replace('CPN-', '') ||
            cCode.replace('CPN-', '') === cleanId.replace('CPN-', '')
          );
        });

        const codeToDelete = (couponToDelete?.code || id).toUpperCase();
        const idToDelete = (couponToDelete?.id || id).toUpperCase();

        if (isSupabaseConfigured) {
          await supabase
            .from('coupons')
            .delete()
            .or(`id.eq.${idToDelete},code.eq.${codeToDelete}`);
        }

        const idsToRemove = Array.from(new Set([
          idToDelete,
          codeToDelete,
          cleanId,
          ...(codeToDelete === 'NEXAI10' || cleanId === '1' ? ['CPN-1', '1', 'NEXAI10'] : []),
          ...(codeToDelete === 'SUMMER20' || cleanId === '2' ? ['CPN-2', '2', 'SUMMER20'] : []),
          ...(codeToDelete === 'WELCOME5' || cleanId === '3' ? ['CPN-3', '3', 'WELCOME5'] : []),
        ]));

        set((state) => ({
          coupons: state.coupons.filter((c) => {
            const cId = String(c.id).toUpperCase();
            const cCode = String(c.code).toUpperCase();
            return cId !== idToDelete && cCode !== codeToDelete && cCode !== cleanId && cId !== cleanId;
          }),
          deletedCouponIds: Array.from(new Set([...state.deletedCouponIds, ...idsToRemove, codeToDelete, cleanId])),
        }));

        return { success: true };
      },

      validateCoupon: async (code) => {
        const cleanCode = code.trim().toUpperCase();
        if (!cleanCode) return { ok: false, error: 'Please enter a promo code' };

        const deletedIds = (get().deletedCouponIds || []).map((d) => String(d).toUpperCase());

        // 1. Strict Deleted Check: Block immediately if deleted
        if (deletedIds.includes(cleanCode) || deletedIds.includes(`CPN-${cleanCode}`)) {
          return { ok: false, error: 'This promo code has been deleted and is no longer valid' };
        }

        // 2. Local Active Coupon Check
        const localCoupon = (get().coupons || []).find(
          (c) => c.code.toUpperCase() === cleanCode && !deletedIds.includes(String(c.id).toUpperCase()) && !deletedIds.includes(String(c.code).toUpperCase())
        );

        if (localCoupon) {
          if (localCoupon.status === 'ACTIVE') {
            return { ok: true, percent: localCoupon.discountPercent };
          }
          return { ok: false, error: 'This promo code has expired' };
        }

        // 3. Supabase DB Check (only if not locally deleted)
        if (isSupabaseConfigured) {
          const { data } = await supabase
            .from('coupons')
            .select('discount_percent, is_active, code')
            .eq('code', cleanCode)
            .maybeSingle();

          if (data && data.is_active) {
            return { ok: true, percent: Number(data.discount_percent) };
          }
        }

        return { ok: false, error: 'Invalid or inactive promo code' };
      },
    }),
    {
      name: 'nexcart-coupons-storage',
      version: 4,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      migrate: (persistedState: any) => {
        if (!persistedState) {
          return { coupons: [], deletedCouponIds: ['NEXAI10', '1', 'CPN-1'], loading: false, error: null };
        }
        const oldCoupons: Coupon[] = persistedState.coupons || [];
        const oldDeleted: string[] = persistedState.deletedCouponIds || [];
        
        // Auto-purge NEXAI10 if deleted from admin
        const updatedDeleted = Array.from(new Set([...oldDeleted, 'NEXAI10', '1', 'CPN-1']));
        const updatedCoupons = oldCoupons.filter(
          (c) => !updatedDeleted.includes(String(c.id).toUpperCase()) && !updatedDeleted.includes(String(c.code).toUpperCase())
        );

        return {
          coupons: updatedCoupons,
          deletedCouponIds: updatedDeleted,
          loading: false,
          error: null,
        };
      },
    }
  )
);
