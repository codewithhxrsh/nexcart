// Supabase client — anon (public) role only.
// NEVER put a service_role key in this file or anywhere in the client bundle.
import { createClient, SupabaseClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';

export const isSupabaseConfigured = Boolean(url && anonKey);

export const supabase: SupabaseClient = createClient(
  url || 'https://placeholder.supabase.co',
  anonKey || 'placeholder'
);

// Maps a snake_case `products` row from Supabase to the app's Product type.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function mapProduct(row: any): import('../types').Product {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    description: row.description,
    aiSummary: row.ai_summary ?? undefined,
    aiPros: row.ai_pros ?? undefined,
    aiCons: row.ai_cons ?? undefined,
    price: Number(row.price),
    discountPrice: row.discount_price != null ? Number(row.discount_price) : undefined,
    stock: row.stock,
    brand: row.brand,
    images: Array.isArray(row.images) ? row.images : [],
    rating: Number(row.rating),
    reviewCount: row.review_count,
    category: row.category,
    isFeatured: row.is_featured ?? false,
    specifications: row.specifications ?? undefined,
    approvalStatus: 'APPROVED',
  };
}
