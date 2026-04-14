# Savoria — Restaurant Deals & Ordering System
## Complete Setup Guide

---

## 1. Prerequisites

- Node.js 18+
- A [Supabase](https://supabase.com) account (free tier works)
- A [Vercel](https://vercel.com) account (for deployment)

---

## 2. Supabase Project Setup

### 2.1 Create a Project

1. Go to [https://supabase.com](https://supabase.com) → **New Project**
2. Name it `savoria` (or anything you like)
3. Set a strong database password
4. Choose the region closest to your users
5. Click **Create new project** and wait ~2 minutes

---

### 2.2 Run the SQL Schema

Go to **SQL Editor** in your Supabase dashboard and run the following:

```sql
-- ============================================================
-- SAVORIA RESTAURANT APP — DATABASE SCHEMA
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- TABLE: users
-- ============================================================
CREATE TABLE IF NOT EXISTS public.users (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name        TEXT,
  email       TEXT,
  phone       TEXT,
  role        TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- TABLE: products
-- ============================================================
CREATE TABLE IF NOT EXISTS public.products (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title       TEXT NOT NULL,
  description TEXT,
  price       NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
  image_url   TEXT,
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- TABLE: orders
-- ============================================================
CREATE TABLE IF NOT EXISTS public.orders (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  product_id  UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  status      TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled')),
  location    TEXT,
  lat         DOUBLE PRECISION,
  lng         DOUBLE PRECISION,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================

ALTER TABLE public.users    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders   ENABLE ROW LEVEL SECURITY;

-- USERS policies
CREATE POLICY "Users can view their own profile"
  ON public.users FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON public.users FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile"
  ON public.users FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Allow admins to view all users (for order details)
CREATE POLICY "Admins can view all users"
  ON public.users FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.users
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- PRODUCTS policies
CREATE POLICY "Anyone can view active products"
  ON public.products FOR SELECT
  USING (is_active = TRUE OR (
    EXISTS (
      SELECT 1 FROM public.users
      WHERE id = auth.uid() AND role = 'admin'
    )
  ));

CREATE POLICY "Admins can insert products"
  ON public.products FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.users
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Admins can update products"
  ON public.products FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.users
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Admins can delete products"
  ON public.products FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.users
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- ORDERS policies
CREATE POLICY "Customers can view their own orders"
  ON public.orders FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Customers can create orders"
  ON public.orders FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all orders"
  ON public.orders FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.users
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Admins can update order status"
  ON public.orders FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.users
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- ============================================================
-- STORAGE BUCKET: product-images
-- ============================================================
-- Run this separately in the SQL editor:

INSERT INTO storage.buckets (id, name, public)
VALUES ('product-images', 'product-images', TRUE)
ON CONFLICT (id) DO NOTHING;

-- Storage policies
CREATE POLICY "Anyone can view product images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'product-images');

CREATE POLICY "Admins can upload product images"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'product-images' AND
    EXISTS (
      SELECT 1 FROM public.users
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Admins can delete product images"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'product-images' AND
    EXISTS (
      SELECT 1 FROM public.users
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- ============================================================
-- REALTIME: Enable for orders table
-- ============================================================
ALTER PUBLICATION supabase_realtime ADD TABLE public.orders;

-- ============================================================
-- SEED: Optional sample products
-- ============================================================
INSERT INTO public.products (title, description, price, is_active) VALUES
  ('Grilled Salmon Platter', 'Atlantic salmon with seasonal vegetables and herb butter sauce.', 24.99, TRUE),
  ('Truffle Mushroom Risotto', 'Creamy arborio rice with wild mushrooms and black truffle oil.', 19.99, TRUE),
  ('Wagyu Beef Burger', 'Premium wagyu patty, aged cheddar, caramelized onions, brioche bun.', 22.99, TRUE),
  ('Lobster Bisque', 'Rich, velvety bisque with fresh Maine lobster and a touch of sherry.', 16.99, TRUE),
  ('Margherita Pizza', 'San Marzano tomatoes, fresh mozzarella, basil, extra virgin olive oil.', 18.99, TRUE),
  ('Chocolate Lava Cake', 'Warm chocolate cake with a molten center, vanilla bean ice cream.', 9.99, TRUE);
```

---

### 2.3 Make a User an Admin

After signing up with your admin email, run this SQL:

```sql
-- Replace with the actual user's email
UPDATE public.users
SET role = 'admin'
WHERE email = 'admin@yourdomain.com';

-- Or by user ID (find it in Authentication → Users):
UPDATE public.users
SET role = 'admin'
WHERE id = 'paste-user-uuid-here';
```

---

### 2.4 Configure Authentication Providers

#### Google OAuth
1. Go to **Authentication → Providers → Google**
2. Enable it
3. Create a Google OAuth app at [console.cloud.google.com](https://console.cloud.google.com):
   - Create a project → APIs & Services → Credentials → OAuth 2.0 Client ID
   - Application type: **Web application**
   - Authorized redirect URIs: `https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback`
4. Copy **Client ID** and **Client Secret** into Supabase

#### Phone / SMS (OTP)
1. Go to **Authentication → Providers → Phone**
2. Enable it
3. For production, connect Twilio:
   - Sign up at [twilio.com](https://twilio.com)
   - Get Account SID, Auth Token, and a phone number
   - Enter in Supabase Phone settings
4. For testing, Supabase has a **test OTP** mode (OTP is always `000000`)

---

### 2.5 Configure Auth Redirect URL

In **Authentication → URL Configuration**:
- **Site URL**: `http://localhost:3000` (dev) or `https://your-app.vercel.app` (prod)
- **Redirect URLs**: Add `http://localhost:3000/auth/callback` and `https://your-app.vercel.app/auth/callback`

---

## 3. Local Development Setup

### 3.1 Clone and Install

```bash
# Create the project (or clone your repo)
cd restaurant-app
npm install
```

### 3.2 Environment Variables

Create `.env.local` from the example:

```bash
cp .env.local.example .env.local
```

Fill in your values:

```env
# Get these from Supabase → Project Settings → API
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Your local URL
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

> ⚠️ Never commit `.env.local` to git. It's already in `.gitignore`.

### 3.3 Run the Dev Server

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

---

## 4. Project Structure

```
restaurant-app/
├── app/
│   ├── page.tsx                    # Homepage — customer deals
│   ├── layout.tsx                  # Root layout
│   ├── globals.css                 # Global styles
│   ├── login/
│   │   └── page.tsx               # Login page (Google + OTP)
│   ├── orders/
│   │   └── page.tsx               # Customer order history
│   ├── admin/
│   │   ├── layout.tsx             # Admin layout with sidebar
│   │   ├── page.tsx               # Admin products dashboard
│   │   └── orders/
│   │       └── page.tsx           # Admin orders management
│   └── auth/
│       └── callback/
│           └── route.ts           # OAuth callback handler
│
├── components/
│   ├── ui/
│   │   ├── Navbar.tsx             # Top navigation
│   │   ├── StatusBadge.tsx        # Order status badges
│   │   └── Skeleton.tsx           # Loading skeletons
│   ├── customer/
│   │   └── ProductCard.tsx        # Deal card + order modal
│   └── admin/
│       ├── AdminSidebar.tsx       # Dashboard sidebar
│       ├── ProductForm.tsx        # Add/edit product form
│       ├── ProductList.tsx        # Product CRUD list
│       └── OrdersTable.tsx        # Real-time orders table
│
├── lib/
│   ├── supabase/
│   │   ├── client.ts              # Browser Supabase client
│   │   └── server.ts              # Server Supabase clients
│   └── actions/
│       ├── auth.ts                # Auth server actions
│       ├── products.ts            # Product server actions
│       └── orders.ts              # Order server actions
│
├── hooks/
│   ├── useAuth.ts                 # Auth state hook
│   └── useRealtimeOrders.ts       # Real-time orders hook
│
├── types/
│   └── database.ts                # TypeScript types
│
├── middleware.ts                   # Route protection
├── .env.local.example             # Environment template
├── next.config.mjs
├── tailwind.config.ts
└── tsconfig.json
```

---

## 5. User Flows

### Customer Flow
1. Visit `/` → Browse active deals
2. Click **Order Now** → Redirect to `/login` if not authenticated
3. After login → Modal opens with delivery location input
4. User grants location permission (or types manually)
5. Click **Place Order** → Order created with `pending` status
6. Redirected to `/orders` to track order history

### Admin Flow
1. Visit `/login` → Sign in with admin account
2. Middleware detects `role = 'admin'` → Redirect to `/admin`
3. Add/edit/delete products, toggle visibility
4. Visit `/admin/orders` → See all orders in real-time
5. Click **Confirm** or **Cancel** on pending orders

---

## 6. Deployment to Vercel

### 6.1 Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/savoria.git
git push -u origin main
```

### 6.2 Deploy on Vercel

1. Go to [vercel.com](https://vercel.com) → **New Project**
2. Import your GitHub repo
3. Add environment variables:

| Key | Value |
|-----|-------|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Your service role key |
| `NEXT_PUBLIC_APP_URL` | `https://your-app.vercel.app` |

4. Click **Deploy**

### 6.3 Update Supabase After Deployment

In Supabase → **Authentication → URL Configuration**:
- Add `https://your-app.vercel.app` to Site URL
- Add `https://your-app.vercel.app/auth/callback` to Redirect URLs

---

## 7. Features Reference

| Feature | Implementation |
|---------|---------------|
| Google OAuth | `signInWithGoogle()` → Supabase OAuth flow |
| Phone OTP | `sendOTP()` + `verifyOTP()` → Supabase Phone Auth |
| Role-based access | Middleware checks DB role before each admin route |
| Image upload | Supabase Storage bucket `product-images` |
| Real-time orders | `useRealtimeOrders` hook with `postgres_changes` |
| Geolocation | Browser Geolocation API + Nominatim reverse geocoding |
| Server Actions | All mutations use Next.js Server Actions |
| Loading states | Suspense boundaries + skeleton components |
| Toast notifications | `react-hot-toast` throughout |

---

## 8. Making Someone an Admin

Since admins are manually assigned:

```sql
-- In Supabase SQL Editor
UPDATE public.users
SET role = 'admin'
WHERE email = 'your-admin@email.com';
```

Then sign out and sign back in.

---

## 9. Environment Variables Reference

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | ✅ | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ✅ | Public anon key (safe for browser) |
| `SUPABASE_SERVICE_ROLE_KEY` | ✅ | Service role key (server-only!) |
| `NEXT_PUBLIC_APP_URL` | ✅ | Full URL of your app |

> ⚠️ `SUPABASE_SERVICE_ROLE_KEY` bypasses RLS. Never expose it to the browser.

---

## 10. Common Issues

**"Invalid API key"** → Double-check your env vars are saved and the dev server restarted.

**Google login not working** → Verify the redirect URI in Google Cloud Console matches exactly: `https://YOUR_REF.supabase.co/auth/v1/callback`

**Phone OTP not sending** → In development, Supabase may show the OTP in the dashboard logs. For production, configure Twilio.

**Images not showing** → Make sure the `product-images` bucket is set to **public** in Supabase Storage.

**Admin redirect loop** → Make sure you've run the SQL to set your user's role to `'admin'`.

**Real-time not working** → Ensure `ALTER PUBLICATION supabase_realtime ADD TABLE public.orders;` was run.
