# Workspace Coding Rules: NexCart AI

## 🎨 UI & Design Principles
1. **Aesthetics First**: Every UI page must feature curated color palettes, glassmorphism (`glass-panel`/`glass-card`), high-contrast dark modes (`#090d16`), and fluid typography.
2. **Interactive States**: Every button must have hover, active, loading, and disabled states. Never leave unhandled empty links (`href="#"`).
3. **No Unhandled Errors**: All APIs must wrap responses in `{ status: 'success' | 'error', data, message }`.

## 🏗️ State & Code Architecture
1. **Zustand State Stores**: Keep cart state in `useCartStore`, wishlist in `useWishlistStore`, and auth state in `useAuthStore`.
2. **SSR & Hydration Safety**: When reading client-side stores or local storage in Next.js App Router pages, use `useEffect` mounting guards (`const [mounted, setMounted] = useState(false)`).
3. **Prisma ORM Standards**: Model schemas strictly with explicit relations and seed scripts.
