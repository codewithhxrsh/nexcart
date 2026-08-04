#!/usr/bin/env node
/**
 * Seeds categories + products into Supabase.
 *
 * Uses the SERVICE_ROLE key — server-side only. Never expose it to the browser.
 *
 * Usage:
 *   node supabase/seed.mjs
 *
 * Reads SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY from the environment
 * or from supabase/.env (created by you, gitignored).
 */
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClient } from '@supabase/supabase-js';

const __dirname = dirname(fileURLToPath(import.meta.url));

// Load supabase/.env if present (KEY=VALUE lines)
const envPath = join(__dirname, '.env');
if (existsSync(envPath)) {
  for (const line of readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (match) process.env[match[1]] = match[2].trim();
  }
}

const url = process.env.SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error(
    'Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY. Create supabase/.env (see supabase/.env.example).'
  );
  process.exit(1);
}

const seedData = JSON.parse(
  readFileSync(join(__dirname, 'seed-data.json'), 'utf8')
);

const supabase = createClient(url, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

async function run() {
  // Upsert coupons (by code)
  if (seedData.coupons?.length) {
    const { data: coupons, error: couponErr } = await supabase
      .from('coupons')
      .upsert(seedData.coupons, { onConflict: 'code' })
      .select('code');
    if (couponErr) {
      console.error('Failed to seed coupons:', couponErr.message);
      process.exit(1);
    }
    console.log(`✓ ${coupons.length} coupons seeded`);
  }

  // Upsert categories (by slug)
  const { data: cats, error: catErr } = await supabase
    .from('categories')
    .upsert(seedData.categories, { onConflict: 'slug' })
    .select('id, slug');

  if (catErr) {
    console.error('Failed to seed categories:', catErr.message);
    process.exit(1);
  }
  console.log(`✓ ${cats.length} categories seeded`);

  const slugToId = Object.fromEntries(cats.map((c) => [c.slug, c.id]));

  // Attach category_id + upsert products (by slug)
  const products = seedData.products.map((p) => {
    const catSlug = seedData.categories.find((c) => c.name === p.category)?.slug;
    return { ...p, category_id: catSlug ? slugToId[catSlug] : null };
  });

  const { data: prods, error: prodErr } = await supabase
    .from('products')
    .upsert(products, { onConflict: 'slug' })
    .select('slug');

  if (prodErr) {
    console.error('Failed to seed products:', prodErr.message);
    process.exit(1);
  }
  console.log(`✓ ${prods.length} products seeded`);
  console.log('Done. Your catalog is live in Supabase.');
}

run();
