# 01. Full-Stack System Architecture & Overview

## 🎯 High-Level Monorepo Structure

```text
d:/ecommerce/
├── client/          # Next.js 14 App Router (React 18 + TypeScript + Tailwind CSS)
├── server/          # Express.js Server (TypeScript + Prisma ORM + JWT + Stripe + OpenAI)
├── docs/            # Technical Interview Preparation Guides & Line-by-Line Docs
├── package.json     # Monorepo concurrently task launcher
└── README.md        # Portfolio landing guide
```

---

## 🔄 Client-Server Communication Flow

```text
  [ User Browser / Next.js Client (Port 3000) ]
                      |
                      | 1. HTTP REST Requests (JSON Payload / Bearer Token)
                      v
  [ Express.js REST API Server (Port 5000) ]
        |             |              |
        | 2. Query    | 3. Payment   | 4. AI Intent Prompt
        v             v              v
[ Database (Prisma)] [Stripe API]  [OpenAI API Engine]
```

---

## 💡 How to Explain This in an Interview

**Q: "Can you walk me through the architecture of your E-Commerce project?"**

> **Answer**:
> "I built NexCart AI as a high-performance full-stack monorepo separating concerns into a **Next.js 14 App Router frontend** and an **Express.js TypeScript backend**.
>
> On the **client side**, I leveraged Server Components and Client Components with Framer Motion animations and Zustand for state management. This ensures ultra-fast page rendering and instant UI feedback without full page reloads.
>
> On the **server side**, Express handles security middleware (Helmet, CORS, Morgan), Prisma ORM data persistence, JWT authentication, and integrations with Stripe for payments and OpenAI for intent parsing."
