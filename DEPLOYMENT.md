# Emerald Grocers — Deployment Guide (Vercel)

This project is configured to run **SQLite locally** and **PostgreSQL on Vercel** automatically.

---

## What was fixed / configured

| Item | File | Purpose |
|------|------|---------|
| Vercel framework detection | `vercel.json` | Forces `framework: nextjs` + custom build |
| Node.js runtime for uploads | `src/app/api/upload/route.ts` | `export const runtime = 'nodejs'` |
| Auto DB switch | `scripts/prepare-prisma.js` | Picks SQLite or PostgreSQL schema from `DATABASE_URL` |
| Safe seeding | `scripts/seed-if-empty.js` | Seeds the demo catalogue only when the DB is empty |
| Vercel build pipeline | `package.json` → `vercel-build` | generate → db push → seed-if-empty → next build |
| Node version | `package.json` → `engines.node` | Pins Node 24 (Vercel no longer supports Node 20) |
| Price types | `prisma/schema.postgresql.prisma` | `Float` instead of `Decimal` so data serializes to client components |
| Prisma seed config | `package.json` → `prisma.seed` | Allows `prisma db seed` |

---

## Local development (SQLite)

```powershell
cd "C:\Users\umama\Desktop\Website development\Starter Package 45\Super Market\supermarket-website"

# Database: create the SQLite DB and load the mock catalogue (36 products)
npm run db:mock

# Run
npm run dev
```

Open http://localhost:3000 — Admin: http://localhost:3000/admin/login
Login: `admin@emeraldgrocers.lk` / `Admin@123456`

---

## Deploy to Vercel

### 1. Create a free PostgreSQL database (REQUIRED)
`DATABASE_URL` must point to a **real** database. A placeholder like
`postgresql://user:pass@host/db` will fail with `P1001: Can't reach database server at host`.

**Option A — Neon (fastest):**
1. Go to https://neon.tech → sign up (free)
2. Create a project (choose a region close to you)
3. On the dashboard, copy the **Connection string** (it looks like
   `postgresql://USER:PASSWORD@ep-xxxx.region.aws.neon.tech/neondb?sslmode=require`)
4. That is your `DATABASE_URL`

**Option B — Vercel Postgres:**
1. Vercel Dashboard → **Storage** → **Create** → **Postgres**
2. Copy the `POSTGRES_URL` / connection string
3. Use it as `DATABASE_URL` (keep `?sslmode=require`)

### 2. Push the repo to GitHub
```powershell
git init
git add .
git commit -m "Deploy supermarket website"
git remote add origin https://github.com/<you>/<repo>.git
git branch -M main
git push -u origin main
```

### 3. Import to Vercel
- vercel.com → **Add New → Project** → import the repo
- Framework Preset: **Next.js** (should be auto-detected)
- Node.js Version: **24.x**

### 4. Add Environment Variables (Project → Settings → Environment Variables)

| Name | Value |
|------|-------|
| `DATABASE_URL` | your PostgreSQL connection string |
| `SESSION_SECRET` | a long random string |
| `NEXT_PUBLIC_SITE_URL` | `https://your-project.vercel.app` |

Optional (image uploads to Cloudinary):
`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`

> If Cloudinary is not set, uploads fall back to `/public/uploads` (works locally; on Vercel this is read-only, so use Cloudinary for production uploads).

### 5. Deploy
Vercel runs `npm run vercel-build`, which:
1. selects the PostgreSQL schema (because `DATABASE_URL` is postgres)
2. generates Prisma Client
3. pushes the schema to your database
4. seeds the DB **only if empty**
5. builds Next.js

### 6. Verify
- Public site loads with products/categories
- `/admin/login` → `admin@emeraldgrocers.lk` / `Admin@123456`
- Add/edit a product, upload an image, send a contact message

---

## Demo mode (no database)

The build is designed to succeed even if `DATABASE_URL` is missing or wrong.
The public site, catalogue search, offers, gallery, and admin pages then use the
mock dataset in `data/mock-data.json` (via `src/lib/mock-data.ts`).

- Admin login in demo mode: `admin@emeraldgrocers.lk` / `Admin@123456`
- Admin pages are **read-only** in demo mode — saving requires a real database.
- Contact messages are accepted but not stored.

Once `DATABASE_URL` points to a real PostgreSQL database, the mock fallback is
never used and all changes persist normally.

---

## Why PostgreSQL is required on Vercel

Vercel's serverless filesystem is **ephemeral and read-only at runtime**. A SQLite file
(`dev.db`) cannot store admin changes (products, messages, settings) in production.
PostgreSQL is a real hosted database, so all writes persist.

Without a database the site still renders a complete demo catalogue (mock data),
but admin changes and contact messages are not saved.

---

## Security checklist before going live
- [ ] Change the default admin password (or create a new admin and delete the default)
- [ ] Set a strong `SESSION_SECRET`
- [ ] Use Cloudinary (or another object store) for uploads
- [ ] Set `NEXT_PUBLIC_SITE_URL` to your real domain
