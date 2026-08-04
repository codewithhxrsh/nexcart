'use client';

import { useEffect } from 'react';
import { useAuthStore } from '../store/useAuthStore';
import { useProductStore } from '../store/useProductStore';

/**
 * Bootstraps the Supabase integration once per page load:
 *  - restores the auth session + subscribes to auth changes
 *  - hydrates the catalog from the Supabase `products` table
 */
export default function SupabaseInit() {
  useEffect(() => {
    useAuthStore.getState().init();
    useProductStore.getState().fetchProducts();
  }, []);

  return null;
}
