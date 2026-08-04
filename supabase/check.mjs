#!/usr/bin/env node
/**
 * Diagnostics — checks which NexCart tables exist in Supabase and reports
 * missing ones. Uses the service_role key (server-side only).
 *
 *   node supabase/check.mjs
 */
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClient } from '@supabase/supabase-js';

const __dirname = dirname(fileURLToPath(import.meta.url));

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
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.');
  process.exit(1);
}

const supabase = createClient(url, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const TABLES = ['profiles', 'categories', 'products', 'orders', 'order_items', 'reviews', 'coupons'];

async function check() {
  let ok = true;
  for (const table of TABLES) {
    const { data, error } = await supabase.from(table).select('*').limit(1);
    if (error) {
      ok = false;
      console.log(`✗ ${table.padEnd(12)} MISSING / NOT VISIBLE  (${error.message})`);
    } else {
      console.log(`✓ ${table.padEnd(12)} exists${Array.isArray(data) && data.length ? ` (${data.length}+ row)` : ''}`);
    }
  }

  if (!ok) {
    console.log('\nThe schema is incomplete. Open your Supabase Dashboard → SQL Editor,\npaste the ENTIRE contents of supabase/schema.sql, and run it.');
    console.log('After running, also execute:  NOTIFY pgrst, \'reload schema\';  to refresh the cache.');
  } else {
    console.log('\nAll tables present. If the app still errors, the relationship cache may be stale:');
    console.log('  Run in SQL Editor:  NOTIFY pgrst, \'reload schema\';');
    console.log('\nThen seed with:  npm run supabase:seed');
  }
}

check();
