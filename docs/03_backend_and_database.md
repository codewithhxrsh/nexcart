# 03. Backend & Database Deep Dive

## ⚙️ Express Server Architecture (`server/src/app.ts`)

- **Security & Middleware Stack**:
  ```ts
  app.use(helmet()); // Sets HTTP security headers to protect against clickjacking, XSS, etc.
  app.use(cors({ origin: "http://localhost:3000", credentials: true })); // Allows secure cross-origin requests
  app.use(morgan("dev")); // Logs incoming HTTP requests in console (GET /api/products 200 14ms)
  app.use(express.json()); // Parses incoming JSON body payloads
  ```

---

## 🗄️ Database Schema & Prisma ORM (`server/prisma/schema.prisma`)

### Data Modeling Highlights

1. **User**: Stores user account credentials, hashed password, role (`USER` | `ADMIN`).
2. **Product**: Stores title, price, discount price, stock units, rating, brand, and AI JSON fields (`aiSummary`, `aiPros`, `aiCons`).
3. **Order & OrderItem**: 1-to-many relation modeling customer purchases with shipping address and Stripe Session IDs.

### 🌟 Prisma Singleton Client (`server/src/prisma/client.ts`)

```ts
const globalForPrisma = global as unknown as { prisma: PrismaClient };

export const prisma = globalForPrisma.prisma || new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
```

> **Interview Explanation**: In development, hot-reloading (via `tsx watch`) restarts server modules frequently. If we create a new `new PrismaClient()` on every file save, SQLite/PostgreSQL runs out of database connections. Storing `prisma` on Node's `global` object reuses the existing connection pool.

---

## 🔐 JWT Authentication & Password Hashing

### 1. Password Hashing with `bcryptjs` (`server/src/controllers/authController.ts`)

```ts
const passwordHash = await bcrypt.hash(password, 10);
```

- **10 Salt Rounds**: Computes a cryptographic salt to prevent rainbow table attacks. Never stores plain-text passwords.

### 2. Token Generation & Verification Middleware (`server/src/middleware/authMiddleware.ts`)

```ts
const token = authHeader.split(" ")[1];
const decoded = jwt.verify(token, process.env.JWT_SECRET) as any;
req.user = decoded; // Attaches authenticated user object to Express request
```
