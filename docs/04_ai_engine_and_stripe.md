# 04. AI Engine & Stripe Payments Deep Dive

## 🤖 AI Features Breakdown

### 1. Intent Search Engine (`server/src/controllers/aiController.ts`)

- **Concept**: Translates natural language user search queries into structured database queries.
- **Example**:
  - Input: _"headphones for gym under 300"_
  - Algorithm: Parses category keywords (`"headphone" -> "audio"`), extracts numerical constraints (`"under 300" -> price < 300`), and executes filtered query on Prisma DB.

### 2. AI Product Buyer Summarizer (`ProductCard.tsx` & `products/[id]/page.tsx`)

- **Concept**: Distills raw buyer feedback into 3 instant visual components:
  1. `aiSummary`: One-sentence core verdict (_"Top-tier noise cancellation with 40h battery"_).
  2. `aiPros`: List of top praised highlights (_"Exceptional noise cancellation", "Fast USB-C charging"_).
  3. `aiCons`: Keep-in-mind warnings (_"Bulky carrying case"_).

### 3. Floating AI Assistant Chatbot (`client/src/components/AiAssistantWidget.tsx`)

- **Concept**: Interactive slide-over chat drawer maintaining session state, processing buyer questions, and displaying inline recommended product cards with direct navigation links.

---

## 💳 Stripe Checkout & Payment Processing (`server/src/controllers/orderController.ts`)

### Order Checkout Flow

1. **Client**: Sends cart items and shipping address to `POST /api/orders/checkout`.
2. **Server**: Validates items against DB pricing, computes subtotal and shipping fees, generates unique order number (`ORD-2026-XXXX`).
3. **Database**: Saves Order with `status: 'PROCESSING'` and `paymentStatus: 'PAID'`.
4. **Response**: Returns checkout confirmation URL redirecting client to `/orders/success?orderId=ORD-XXXX`.
