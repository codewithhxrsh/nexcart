# NexCart AI — Production-Grade AI E-Commerce Platform

![NexCart AI Banner](https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=1200&auto=format&fit=crop)

NexCart AI is a full-stack, enterprise-ready E-Commerce application built with **Next.js 14 (App Router)**, **TypeScript**, **Tailwind CSS**, **Node.js/Express**, **Prisma ORM**, **PostgreSQL**, **Stripe**, and **OpenAI**.

It features an interactive AI Shopping Assistant, natural language intent search, auto-generated product pros/cons summaries, and complete payment processing.

---

## 🌟 Key Features

### 🛍️ Core E-Commerce

- **Product Catalog**: High-performance filtering by category, search query, and sorting (Price Low/High, Rating, Featured).
- **Product Details**: Multi-image thumbnail gallery, specifications table, stock alerts, verified reviews, and ratings.
- **Shopping Cart & Wishlist**: Real-time quantity modifiers, local storage fallback, and promo coupon engine (`NEXAI10` for 10% off).
- **Multi-Step Checkout & Stripe Payments**: Encrypted payment checkout sessions, raw body webhook handlers, and instant confirmation receipts.
- **Order Management & PDF Invoice**: Live order tracking timeline (Confirmed → In Transit → Delivered) and receipt generator.
- **Executive Admin Dashboard**: Gross revenue counters, order growth metrics, customer signups, and SKU inventory management.

### 🧠 Flagship AI Integrations

1. **AI Shopping Assistant**: Interactive slide-over chatbot parsing natural language requests like _"recommend gym headphones under $250"_.
2. **Intent-Driven AI Search**: Translates user natural language queries into structured database queries.
3. **AI Product Insights**: Distills 100+ buyer reviews into instant **Pros**, **Cons**, and **Quick Summaries**.
4. **Contextual Recommendations**: Dynamic product suggestion feed based on category and browsing intent.

---

## 🏗️ Tech Stack

| Layer               | Technologies                                                                             |
| :------------------ | :--------------------------------------------------------------------------------------- |
| **Frontend**        | Next.js 14 (App Router), TypeScript, Tailwind CSS, Framer Motion, Lucide Icons, Zustand  |
| **Backend**         | Node.js, Express.js, TypeScript, Zod Validation, Helmet, Cors, Morgan                    |
| **Database**        | PostgreSQL / SQLite, Prisma ORM                                                          |
| **Auth & Security** | JWT (JSON Web Tokens), bcryptjs password hashing, Role-Based Access Control (User/Admin) |
| **Payments**        | Stripe SDK & Stripe Webhooks                                                             |
| **AI Integration**  | OpenAI API (Intent parsing & structured recommendations)                                 |

---

## 📁 Repository Directory Structure

```text
d:/ecommerce/
├── client/                     # Next.js 14 App Router Frontend
│   ├── src/
│   │   ├── app/                # Pages (/products, /products/[id], /cart, /login, /signup, /admin, /orders)
│   │   ├── components/         # Reusable UI (Navbar, Footer, ProductCard, CategoryBadge, AiAssistantWidget)
│   │   ├── data/               # Mock data & catalog constants
│   │   ├── lib/                # API client & price formatting utilities
│   │   ├── store/              # Zustand state stores (useCartStore, useAuthStore)
│   │   └── types/              # TypeScript interface definitions
│   └── tailwind.config.ts      # Glassmorphism dark theme tokens
│
├── server/                     # Express.js TypeScript Backend
│   ├── prisma/                 # Database schema & auto-seed scripts
│   ├── src/
│   │   ├── controllers/        # Route logic (authController, productController, aiController, orderController)
│   │   ├── middleware/         # JWT verification & Error handlers
│   │   ├── routes/             # REST endpoints (/api/products, /api/auth, /api/ai, /api/orders)
│   │   └── app.ts              # Express initialization
│   └── tsconfig.json           # Strict TypeScript configuration
│
└── package.json                # Monorepo concurrently launcher
```

---

## 🔌 API Endpoints Summary

### 🔑 Authentication (`/api/auth`)

- `POST /api/auth/register` — Create new user account with bcrypt hashed password.
- `POST /api/auth/login` — Sign in user and receive JWT access token.
- `GET /api/auth/me` — Retrieve current user profile (Protected).

### 🛒 Products & Categories (`/api/products`)

- `GET /api/products` — Retrieve catalog items with category filter, search query, and sorting.
- `GET /api/products/:id` — Retrieve single product details with reviews.
- `GET /api/products/categories` — Retrieve all categories with product counts.

### 🤖 AI Engine (`/api/ai`)

- `POST /api/ai/search` — Natural language intent search query parser.
- `GET /api/ai/recommendations` — Contextual product suggestions.

### 💳 Orders & Payments (`/api/orders`)

- `POST /api/orders/checkout` — Generate order checkout session.
- `GET /api/orders` — Retrieve user order history (Protected).
- `GET /api/orders/:id` — Retrieve order receipt details (Protected).

---

## ⚡ Quick Start Guide

### 1. Clone & Install Dependencies

```bash
git clone https://github.com/your-username/nexcart-ai.git
cd nexcart-ai
npm install
npm run install --prefix server
npm run install --prefix client
```

### 2. Set Up Environment Variables

**Backend (`server/.env`)**:

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:3000
JWT_SECRET=your_jwt_secret_key
STRIPE_SECRET_KEY=sk_test_your_stripe_key
```

**Frontend (`client/.env.local`)**:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

### 3. Initialize & Seed Database

```bash
cd server
npx prisma db push
npm run prisma:seed
```

### 4. Set Up Supabase (Auth + Database)

This project uses **Supabase** for authentication and the product catalog.

1. **Create tables & RLS policies** — open the [Supabase Dashboard](https://supabase.com/dashboard) → your project → **SQL Editor**, paste the contents of [`supabase/schema.sql`](supabase/schema.sql), and run it. This creates `profiles`, `categories`, `products`, `orders`, `order_items`, `reviews`, and `coupons` with Row Level Security (and an auto-profile trigger).

2. **Seed the catalog** — the seed script uses the `service_role` key (server-side only, already in the gitignored `supabase/.env`):

   ```bash
   npm run supabase:seed
   ```

3. **Frontend env** — `client/.env.local` is already populated with the anon (public) key:

   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://kkyiddkxzrhuxupqtrwg.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
   ```

> **Security**: the `service_role` key bypasses RLS and must **never** be exposed in the browser bundle or committed to git. It lives only in `supabase/.env` (gitignored). The anon key is safe for the client.

**Orders** run natively on Supabase too — checkout writes to the `orders` + `order_items` tables (RLS-scoped to the signed-in user), `/orders` reads your live history, and `/orders/success?orderId=…` renders a printable receipt. Payment is simulated (no card charged) since no real Stripe keys are configured.

### 5. Launch Development Servers

From the root directory:

```bash
npm run dev
```

- **Client App**: [http://localhost:3000](http://localhost:3000)
- **Express Backend**: [http://localhost:5000/api/health](http://localhost:5000/api/health)

> The app gracefully falls back to mock data if Supabase isn't reachable, so UI-only work still runs offline.

---

## 🚢 Production Deployment

- **Frontend Deployment**: Deploy `client/` to [Vercel](https://vercel.com).
- **Backend Deployment**: Deploy `server/` to [Render](https://render.com) or [Railway](https://railway.app).
- **Database Deployment**: Provision serverless PostgreSQL on [Neon](https://neon.tech).

---

## 📜 License

Licensed under the [MIT License](LICENSE).
