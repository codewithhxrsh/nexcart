# 02. Frontend Deep Dive & Line-by-Line Explanation

## 🌐 Next.js 14 App Router & Directory Layout

### 1. `client/src/app/layout.tsx` (Root Layout)

- **Purpose**: Wraps every page in the application. Sets the `<html lang="en" className="dark">` and global font styles.
- **Key Concepts**:
  - `export const metadata`: Defines SEO page title, description, and keywords.
  - `children: React.ReactNode`: Next.js injects the active page component inside `<body>`.

### 2. `client/src/app/page.tsx` (Homepage)

- **Purpose**: The main landing experience with Hero CTA, AI Assistant drawer launcher, category pills, and featured product grid.
- **Key Lines Explained**:
  ```tsx
  "use client"; // Marks this file as a Client Component, allowing React hooks like useState
  const [isAiOpen, setIsAiOpen] = useState(false); // Controls opening/closing the floating AI drawer
  ```

---

## 🎨 Glassmorphism & Tailwind CSS System

In `client/src/app/globals.css`:

```css
.glass-panel {
  background: rgba(
    15,
    23,
    42,
    0.65
  ); /* Semi-transparent Slate 900 background */
  backdrop-filter: blur(
    16px
  ); /* Blurs content behind the panel for luxury depth */
  -webkit-backdrop-filter: blur(16px); /* Safari browser compatibility */
  border: 1px solid rgba(255, 255, 255, 0.08); /* Subtle 8% white border line */
}
```

---

## ✨ Framer Motion Animation Components

### `client/src/components/animations/FadeIn.tsx`

- **Line-by-Line Breakdown**:
  ```tsx
  <motion.div
    initial={{ opacity: 0, y: 24 }} // Starts invisible and 24px lower
    animate={{ opacity: 1, y: 0 }}   // Animates to full opacity and original position
    transition={{ duration: 0.5, ease: [0.21, 0.47, 0.32, 0.98] }} // Custom cubic-bezier spring curve
  >
  ```

### `client/src/components/animations/StaggerList.tsx`

- **Line-by-Line Breakdown**:
  ```tsx
  // StaggerContainer delays each child product card by 0.08 seconds
  transition: { staggerChildren: 0.08, delayChildren: 0.1 }
  ```

---

## 🏬 Zustand State Management Stores

### `client/src/store/useCartStore.ts`

- **Why Zustand over Redux/Context?**: Zustand has zero boilerplate, ultra-fast performance, and no unnecessary component re-renders.
- **Key Functions**:
  - `addItem(product, quantity)`: Checks if item already exists in cart. If yes, increments quantity; if no, appends item.
  - `applyCoupon(code)`: Validates code `NEXAI10` and sets `discountPercent: 10`.
  - `getSubtotal()` & `getTotal()`: Computes price total after discount and shipping rules.

### 🛡️ Hydration Mounting Guard Pattern

- **Why do we use `const [mounted, setMounted] = useState(false)`?**
  > **Interview Explanation**: Next.js App Router performs Static Site Generation (SSG) on the server. On the server, `localStorage` and client state do not exist yet. If we read client store values during server render, React encounters a **Hydration Mismatch Warning**. Using `useEffect(() => setMounted(true), [])` guarantees that client store values are only rendered after the component mounts on the client browser.
