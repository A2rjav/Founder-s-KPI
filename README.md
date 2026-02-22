# FounderKPI — Startup Metrics Dashboard

A production-grade SaaS-style analytics dashboard for startup founders to track revenue, user growth, churn, and conversion metrics. Built with Next.js 16, TypeScript, Tailwind CSS, Prisma, and PostgreSQL.

![Tech Stack](https://img.shields.io/badge/Next.js-16-black) ![TypeScript](https://img.shields.io/badge/TypeScript-5-blue) ![Tailwind](https://img.shields.io/badge/Tailwind-4-38BDF8) ![Prisma](https://img.shields.io/badge/Prisma-6-2D3748)

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                        Client (Browser)                      │
│  Next.js App Router · React · Tailwind · Recharts · Framer  │
└──────────────────────────┬──────────────────────────────────┘
                           │ HTTP / JWT Cookie
┌──────────────────────────┴──────────────────────────────────┐
│                      Next.js Middleware                       │
│              Route protection · Auth redirect                │
└──────────────────────────┬──────────────────────────────────┘
                           │
┌──────────────────────────┴──────────────────────────────────┐
│                     Next.js API Routes                       │
│  /api/auth/* · /api/metrics · /api/revenue · /api/users     │
│  /api/export · JWT validation · RBAC enforcement             │
└──────────────────────────┬──────────────────────────────────┘
                           │ Prisma ORM
┌──────────────────────────┴──────────────────────────────────┐
│                       PostgreSQL                             │
│         users · revenue · metrics (3 tables)                 │
└─────────────────────────────────────────────────────────────┘
```

**Key architectural decisions:**
- **Monorepo (Next.js API Routes)** — No separate backend server. Reduces deployment complexity, shares types, and simplifies auth flow. For a dashboard of this scale, API routes are more than sufficient.
- **Server-side JWT validation** — Tokens stored in httpOnly cookies (not localStorage) to prevent XSS attacks. Middleware validates on every protected route.
- **Role-based access** — Three tiers: Admin (full control), Manager (read + limited write), Viewer (read-only). Enforced at both middleware and API handler level.
- **Client-side data fetching** — Dashboard pages use `useEffect` + `fetch` for dynamic data. This allows date range filtering without full page reloads.

---

## Folder Structure

```
founder-dashboard/
├── prisma/
│   ├── schema.prisma          # Database schema (User, Revenue, Metric)
│   └── seed.ts                # Seed script with 24 months of realistic data
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/page.tsx  # Login page with demo credentials
│   │   │   └── signup/page.tsx # Registration page
│   │   ├── (dashboard)/
│   │   │   ├── dashboard/page.tsx  # Main KPI overview
│   │   │   ├── revenue/page.tsx    # Revenue analytics deep-dive
│   │   │   ├── users/page.tsx      # User management (RBAC)
│   │   │   └── settings/page.tsx   # Profile & dark mode
│   │   ├── api/
│   │   │   ├── auth/           # login, signup, me, logout
│   │   │   ├── metrics/        # Dashboard summary + time series
│   │   │   ├── revenue/        # Revenue breakdown + growth rates
│   │   │   ├── users/          # List users, update role/status
│   │   │   └── export/         # CSV export endpoint
│   │   ├── globals.css         # Tailwind imports + custom styles
│   │   ├── layout.tsx          # Root layout with providers
│   │   ├── page.tsx            # Root redirect (→ /dashboard or /login)
│   │   └── providers.tsx       # Auth + Theme context providers
│   ├── components/
│   │   ├── charts/Charts.tsx   # All Recharts components
│   │   ├── layout/             # Sidebar, TopNav, DashboardLayout
│   │   └── ui/                 # MetricCard, Button, Badge, Skeleton, etc.
│   ├── contexts/
│   │   ├── AuthContext.tsx     # Auth state + login/logout/signup
│   │   └── ThemeContext.tsx    # Dark mode toggle with persistence
│   ├── hooks/
│   │   └── useFetch.ts        # Generic data fetching hook
│   ├── lib/
│   │   ├── auth.ts            # JWT sign/verify, password hashing
│   │   ├── prisma.ts          # Prisma client singleton
│   │   └── utils.ts           # Formatters, CSV generation, helpers
│   ├── middleware.ts           # Route protection middleware
│   └── types/
│       └── index.ts           # All TypeScript interfaces
├── .env.example
├── next.config.js
├── postcss.config.js
├── tsconfig.json
└── package.json
```

---

## Database Schema

```sql
-- Users table
users (
  id         TEXT PRIMARY KEY,
  name       TEXT NOT NULL,
  email      TEXT UNIQUE NOT NULL,
  password   TEXT NOT NULL,    -- bcrypt hashed
  role       ENUM('ADMIN','MANAGER','VIEWER') DEFAULT 'VIEWER',
  active     BOOLEAN DEFAULT true,
  avatar     TEXT,
  createdAt  TIMESTAMP DEFAULT now(),
  updatedAt  TIMESTAMP
)

-- Revenue records
revenue (
  id         TEXT PRIMARY KEY,
  amount     FLOAT NOT NULL,
  date       TIMESTAMP NOT NULL,
  source     TEXT NOT NULL,    -- 'subscription' | 'one-time' | 'expansion'
  plan       TEXT,             -- 'starter' | 'pro' | 'enterprise'
  createdAt  TIMESTAMP DEFAULT now()
)

-- Daily/monthly metrics snapshots
metrics (
  id             TEXT PRIMARY KEY,
  activeUsers    INT NOT NULL,
  newUsers       INT NOT NULL,
  churnedUsers   INT NOT NULL,
  churnRate      FLOAT NOT NULL,
  conversionRate FLOAT NOT NULL,
  mrr            FLOAT NOT NULL,
  arr            FLOAT NOT NULL,
  trialUsers     INT NOT NULL,
  paidUsers      INT NOT NULL,
  date           TIMESTAMP UNIQUE NOT NULL,
  createdAt      TIMESTAMP DEFAULT now()
)
```

---

## Features

| Feature | Description |
|---------|-------------|
| **Auth** | JWT login/signup, httpOnly cookies, role-based access |
| **Dashboard** | 5 KPI cards, 4 charts (revenue, users, churn, funnel) |
| **Revenue Analytics** | Breakdown by source, growth rates, monthly table |
| **User Management** | List, search, change roles, enable/disable (Admin only) |
| **Date Filtering** | Preset buttons (7D/30D/90D/6M/1Y/All) + custom date pickers |
| **CSV Export** | Download metrics or revenue data as CSV |
| **Dark Mode** | System-aware toggle with localStorage persistence |
| **Responsive** | Mobile sidebar, responsive grids, touch-friendly |
| **Loading States** | Skeleton loaders for cards, charts, and tables |
| **Error States** | Graceful error display with retry buttons |
| **Empty States** | Informative empty states with actions |

---

## Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL database (local or hosted)

### 1. Install dependencies
```bash
cd founder-dashboard
npm install
```

### 2. Configure environment
```bash
cp .env.example .env
# Edit .env with your PostgreSQL connection string
```

### 3. Set up database
```bash
npx prisma db push      # Create tables
npm run db:seed          # Seed with 24 months of demo data
```

### 4. Run development server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| **Admin** | admin@founderdash.com | Password123! |
| **Manager** | manager@founderdash.com | Password123! |
| **Viewer** | viewer@founderdash.com | Password123! |

**Admin** can manage users (change roles, enable/disable).
**Manager** and **Viewer** have read-only access to all dashboards.

---

## Deployment Guide

### Frontend + API (Vercel)

1. Push code to GitHub
2. Connect repo to [Vercel](https://vercel.com)
3. Set environment variables:
   - `DATABASE_URL` — Your PostgreSQL connection string
   - `JWT_SECRET` — A secure random 32+ character string
   - `NEXT_PUBLIC_APP_URL` — Your Vercel deployment URL
4. Deploy — Vercel auto-detects Next.js

### Database (Neon / Supabase)

**Option A: Neon (recommended)**
1. Create project at [neon.tech](https://neon.tech)
2. Copy the connection string to `DATABASE_URL`
3. Run `npx prisma db push` and `npm run db:seed` locally

**Option B: Supabase**
1. Create project at [supabase.com](https://supabase.com)
2. Go to Settings → Database → Connection string
3. Use the "Transaction" pooling connection string

### Post-deployment checklist:
- [ ] Set `JWT_SECRET` to a cryptographically strong random string
- [ ] Set `NODE_ENV=production`
- [ ] Run database migrations (`npx prisma db push`)
- [ ] Seed demo data (`npm run db:seed`)
- [ ] Verify login works with demo credentials
- [ ] Test dark mode, date filters, CSV export

---

## Business Logic

### Revenue Growth
```
growthRate = ((currentMRR - previousMRR) / previousMRR) × 100
```

### Churn Rate
```
churnRate = (churnedUsers / (activeUsers + churnedUsers)) × 100
```

### Conversion Rate
```
conversionRate = (paidUsers / activeUsers) × 100
```

### Metrics Aggregation
- Revenue is aggregated by month with source breakdown (subscription / expansion / one-time)
- Metrics are snapshot-based: each month stores a point-in-time record
- Growth rates are calculated month-over-month from sequential snapshots

---

## Portfolio Positioning

### How to present this project:

**Title:** "FounderKPI — Full-Stack SaaS Analytics Dashboard"

**Elevator pitch:**
> "I designed and built a production-grade startup metrics dashboard from scratch. It features JWT authentication with role-based access, real-time KPI tracking with interactive charts, CSV data export, responsive dark mode UI, and a PostgreSQL backend with Prisma ORM. The architecture follows patterns used by tools like Stripe Dashboard and Linear."

**Key talking points for interviews:**
1. **Architecture** — Explain the monorepo decision (Next.js API routes vs separate Express backend) and when you'd choose differently
2. **Security** — httpOnly cookies, bcrypt password hashing, middleware-level route protection
3. **Data modeling** — Time-series metrics design, aggregation queries, seed data realism
4. **UX quality** — Skeleton loaders, error boundaries, empty states, responsive design
5. **Type safety** — End-to-end TypeScript, shared interfaces between API and client

### Recording a demo walkthrough:
1. Start at the login page — show demo credential buttons
2. Log in as Admin — show the full dashboard with all 5 KPI cards
3. Demonstrate date range filtering — show data updates
4. Navigate to Revenue — show breakdown charts and monthly table
5. Export a CSV — show it downloads correctly
6. Go to Users — demonstrate role changes and account toggling
7. Toggle dark mode — show it persists
8. Log out and log in as Viewer — show restricted actions
9. Show the codebase structure briefly in your editor

---

## Tech Decisions Explained

| Decision | Reasoning |
|----------|-----------|
| Next.js App Router | Latest stable routing pattern, built-in API routes, server components support |
| Prisma over raw SQL | Type-safe queries, auto-generated client, easy migrations |
| httpOnly JWT cookies | More secure than localStorage (immune to XSS), automatic inclusion in requests |
| Recharts | Most mature React charting library, great TypeScript support, highly customizable |
| Framer Motion | Production-quality animations with minimal bundle impact |
| Tailwind CSS v4 | Utility-first approach scales well for dashboards, consistent design system |
| Client-side fetching | Dashboard data needs to be dynamic with filters; SSR would over-complicate cache invalidation |

---

## License

MIT
