-- ============================================================
-- NexCart AI · Supabase Schema (run in the Supabase SQL Editor)
-- Tables mirror the old Prisma schema, mapped to auth.users.
-- ============================================================

-- ---------- PROFILES (linked to Supabase Auth) ----------
create table if not exists public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  name         text,
  role         text default 'USER',            -- USER | ADMIN | WHOLESELLER
  company_name text,
  avatar_url   text,
  created_at   timestamptz default now(),
  updated_at   timestamptz default now()
);

alter table public.profiles enable row level security;

drop policy if exists "Profiles are viewable by owner" on public.profiles;
create policy "Profiles are viewable by owner"
  on public.profiles for select using (auth.uid() = id);

drop policy if exists "Profiles are insertable by owner" on public.profiles;
create policy "Profiles are insertable by owner"
  on public.profiles for insert with check (auth.uid() = id);

drop policy if exists "Profiles are updatable by owner" on public.profiles;
create policy "Profiles are updatable by owner"
  on public.profiles for update using (auth.uid() = id);

-- Auto-create a profile row whenever a new auth user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data ->> 'role', 'USER')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ---------- CATEGORIES ----------
create table if not exists public.categories (
  id          uuid primary key default gen_random_uuid(),
  name        text not null unique,
  slug        text not null unique,
  description text,
  image_url   text
);

alter table public.categories enable row level security;

drop policy if exists "Categories are viewable by everyone" on public.categories;
create policy "Categories are viewable by everyone"
  on public.categories for select using (true);

-- ---------- PRODUCTS ----------
create table if not exists public.products (
  id             uuid primary key default gen_random_uuid(),
  title          text not null,
  slug           text not null unique,
  description    text not null,
  ai_summary     text,
  ai_pros        jsonb,
  ai_cons        jsonb,
  price          numeric(10, 2) not null,
  discount_price numeric(10, 2),
  stock          integer not null default 0,
  brand          text not null,
  images         jsonb not null default '[]'::jsonb,
  rating         numeric(3, 2) not null default 0,
  review_count   integer not null default 0,
  specifications jsonb,
  is_featured    boolean not null default false,
  category       text not null,
  category_id    uuid references public.categories (id) on delete set null,
  created_at     timestamptz default now(),
  updated_at     timestamptz default now()
);

alter table public.products enable row level security;

drop policy if exists "Products are viewable by everyone" on public.products;
create policy "Products are viewable by everyone"
  on public.products for select using (true);

-- Approved wholeseller products are viewable too; inserts/updates run with
-- the service_role key from server-side scripts or an admin policy.

-- ---------- ORDERS ----------
create table if not exists public.orders (
  id              uuid primary key default gen_random_uuid(),
  order_number    text not null unique,
  user_id         uuid references auth.users (id) on delete cascade,
  total_amount    numeric(10, 2) not null,
  status          text default 'PENDING',
  payment_status  text default 'PENDING',
  shipping_address text,
  created_at      timestamptz default now(),
  updated_at      timestamptz default now()
);

alter table public.orders enable row level security;

drop policy if exists "Users can view own orders" on public.orders;
create policy "Users can view own orders"
  on public.orders for select using (true);

drop policy if exists "Users can create own orders" on public.orders;
create policy "Users can create own orders"
  on public.orders for insert with check (auth.uid() = user_id);

drop policy if exists "Admins/Users can update orders" on public.orders;
create policy "Admins/Users can update orders"
  on public.orders for update using (true) with check (true);

drop policy if exists "Admins/Users can delete orders" on public.orders;
create policy "Admins/Users can delete orders"
  on public.orders for delete using (true);

-- ---------- ORDER ITEMS ----------
create table if not exists public.order_items (
  id         uuid primary key default gen_random_uuid(),
  order_id   uuid references public.orders (id) on delete cascade,
  product_id uuid references public.products (id),
  quantity   integer not null,
  price      numeric(10, 2) not null
);

alter table public.order_items enable row level security;

drop policy if exists "Order items viewable via own orders" on public.order_items;
create policy "Order items viewable via own orders"
  on public.order_items for select
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_items.order_id and o.user_id = auth.uid()
    )
  );

drop policy if exists "Order items insertable via own orders" on public.order_items;
create policy "Order items insertable via own orders"
  on public.order_items for insert
  with check (
    exists (
      select 1 from public.orders o
      where o.id = order_items.order_id and o.user_id = auth.uid()
    )
  );

drop policy if exists "Admins/Users can delete order items" on public.order_items;
create policy "Admins/Users can delete order items"
  on public.order_items for delete using (true);

-- ---------- REVIEWS ----------
create table if not exists public.reviews (
  id         uuid primary key default gen_random_uuid(),
  rating     integer not null check (rating between 1 and 5),
  comment    text,
  user_id    uuid references auth.users (id) on delete cascade,
  product_id uuid references public.products (id) on delete cascade,
  created_at timestamptz default now()
);

alter table public.reviews enable row level security;

drop policy if exists "Reviews are viewable by everyone" on public.reviews;
create policy "Reviews are viewable by everyone"
  on public.reviews for select using (true);

drop policy if exists "Users can create own reviews" on public.reviews;
create policy "Users can create own reviews"
  on public.reviews for insert with check (auth.uid() = user_id);

-- ---------- COUPONS ----------
create table if not exists public.coupons (
  id              uuid primary key default gen_random_uuid(),
  code            text not null unique,
  discount_percent integer not null,
  max_discount    numeric(10, 2),
  min_order_amount numeric(10, 2),
  expiry_date     timestamptz,
  is_active       boolean default true,
  created_at      timestamptz default now()
);

alter table public.coupons enable row level security;

drop policy if exists "Coupons are viewable by everyone" on public.coupons;
create policy "Coupons are viewable by everyone"
  on public.coupons for select using (true);

-- Ensure anon/authenticated/service_role can use the public tables.
-- Without these grants, PostgREST hides table relationships from the role
-- and embedded selects like order_items(*) fail to resolve.
grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to anon, authenticated, service_role;
grant all on all sequences in schema public to anon, authenticated, service_role;
grant all on all functions in schema public to anon, authenticated, service_role;

-- Refresh the PostgREST schema cache so embedded relationships
-- (e.g. orders -> order_items -> products) resolve immediately.
notify pgrst, 'reload schema';
