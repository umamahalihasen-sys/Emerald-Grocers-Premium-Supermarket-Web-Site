# Emerald Grocers — Premium Supermarket Product Catalogue & Admin Dashboard

A full-stack, production-ready supermarket product catalogue website and secure administrator dashboard designed for small supermarkets.

> **CRITICAL BUSINESS REQUIREMENT:**  
> This is **NOT an e-commerce website**. Customers browse products, prices, categories, and special offers online before physically visiting the store to make purchases. It contains **no online payments, no shopping carts, no checkout, and no home delivery systems**.

---

## 1. Brand Identity & Colour Palette

| Element | Hex Code | Purpose |
| :--- | :--- | :--- |
| **Forest Green** | `#123D2D` | Navigation, primary action buttons, footer, headings |
| **Warm Cream** | `#F4F0E5` | Background sections, category panels, cards |
| **Muted Gold** | `#C9A45C` | Badges, discount indicators, premium highlights |
| **Dark Text** | `#26332C` | High-contrast readable typography |
| **Light Background**| `#F8F8F5` | Base page body background |

---

## 2. Technology Stack

- **Framework:** Next.js 14 (App Router) with React 18 & TypeScript
- **Styling:** Tailwind CSS with custom brand theme
- **Icons:** Lucide React
- **Database & ORM:** PostgreSQL & Prisma ORM (with local SQLite zero-dependency preview mode)
- **Authentication:** Password hashing via `bcryptjs` + HTTP-only secure signed JWT cookies via `jose`
- **Image Storage:** Integrated local upload endpoint with automated Cloudinary cloud storage support
- **Deployment:** Vercel for web hosting & serverless functions; Neon / Supabase / Railway for hosted PostgreSQL

---

## 3. Public Website Pages

1. **Home (`/`):**
   - Hero banner with welcome introduction and store branding
   - Category cards dynamically loaded from the database
   - Featured products hand-picked by the administrator
   - Active in-store promotional discounts strip
   - "Why Shop With Us" value highlights
   - Physical store details, opening hours, WhatsApp direct button, Google Maps link
   - Shared responsive navigation and footer

2. **About Us (`/about`):**
   - Supermarket heritage, mission, and food quality standards
   - Certified freshness & hill country sourcing information
   - Inside store photograph highlights
   - Customer service commitment

3. **Products Catalogue (`/products`):**
   - Real-time client search without reloading the page
   - Department category filtering with active state indicators
   - Sorting options: Price Low to High, Price High to Low, Name A–Z, Newest
   - Product availability labels: **Available** or **Currently Unavailable**
   - Prices formatted in Sri Lankan Rupees (`LKR 1,250.00`)
   - Interactive Product Quick-View modal with detailed description and WhatsApp inquiry link
   - Mandatory in-store shopping policy reminder banner

4. **Offers & Gallery (`/offers`):**
   - **Special Offers:** Active promotional products showing original price, discounted price, and calculated percentage discount (e.g., `-15% OFF`)
   - **Gallery:** Responsive photo grid of departments, fresh aisles, bakery displays with an **interactive full-screen lightbox preview**

5. **Contact Us (`/contact`):**
   - Physical address: 142 Galle Road, Colombo 03
   - Opening hours: Mon - Sun: 7:30 AM - 10:00 PM
   - Direct store telephone and WhatsApp customer desk links
   - Interactive Google Maps embed
   - Working contact form with client & server-side validation, spam rate limiting, and database storage for admin review

---

## 4. Administrator Dashboard (`/admin`)

A protected administration portal accessible at `/admin/dashboard` featuring a Forest Green sidebar and real-time database CRUD operations:

1. **Admin Login (`/admin/login`):**
   - Secure login form with password verification and rate limiting (5 attempts per 15 mins)
   - HTTP-only session cookie protection

2. **Dashboard Overview (`/admin/dashboard`):**
   - Live metrics calculated directly from the database: Total Products, Categories, Active Offers, Featured Products, Unavailable Products, and Unread Messages
   - Recently added items table
   - Recent admin activity history log
   - Quick action shortcuts

3. **Product Management (`/admin/products`):**
   - Table view with thumbnail, name, category, price in LKR, availability badge, featured flag, and created date
   - Search and category filters
   - Add new product with image upload/URL, negative price validation, and availability toggle
   - Edit existing products
   - Delete product with safety confirmation modal

4. **Category Management (`/admin/categories`):**
   - Create, edit, and delete store categories
   - Automatic slug generation
   - **Data integrity protection:** Prevents accidental deletion of categories that contain assigned products

5. **Offers Management (`/admin/offers`):**
   - Product selector, original price, discounted price, and start/end dates
   - Automatic percentage discount calculation
   - Strict validation: Discounted price must be lower than original price; end date cannot precede start date
   - Expired offers marked automatically

6. **Gallery Management (`/admin/gallery`):**
   - Image upload, photo title, description, display order, and active toggle
   - Delete gallery image

7. **Website Settings (`/admin/settings`):**
   - Update supermarket name, tagline, telephone, WhatsApp, store email, address, opening hours, Google Maps URL, social media links, hero banner, and about story
   - Changes immediately reflect across public website pages

8. **Customer Messages (`/admin/messages`):**
   - View contact inquiries submitted by shoppers
   - Filter by All / Unread
   - View message modal reader
   - Mark as read / unread toggle and delete messages

---

## 5. Getting Started (Local Development)

### Prerequisites
- Node.js `v18+` or `v20+` (tested on Node v24)
- npm or pnpm

### Setup Steps

1. **Clone or Navigate to the project directory:**
   ```bash
   cd supermarket-website
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Environment Variables:**
   Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

4. **Load the demo database (mock data):**
   One command creates the local SQLite database and fills it with the demo catalogue
   (36 products, 8 categories, 22 offers, 8 gallery photos, 4 sample messages):
   ```bash
   npm run db:mock
   ```
   The mock dataset lives in [`data/mock-data.json`](data/mock-data.json) and is shared
   with the runtime fallback, so the site looks the same with or without a database.

   **Default Admin Credentials:**
   - **Email:** `admin@emeraldgrocers.lk`
   - **Password:** `Admin@123456`

   > Prefer the smaller original seed set? Run `npm run db:sqlite && npm run db:seed` instead.

5. **Start Development Server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.
   To access the admin dashboard, visit [http://localhost:3000/admin/login](http://localhost:3000/admin/login).

---

## 5b. Demo Mode — Run Without a Real Database

The website ships with a **mock data layer** so it works even when no PostgreSQL
database is configured (for example on a fresh Vercel deployment):

- Public pages (home, products, offers, about, contact) fall back to
  `src/lib/mock-data.ts` whenever the database is unreachable **or empty**.
- The catalogue search/filter API (`/api/products`) falls back to the same data.
- Admin login accepts the demo account when the database is down:
  `admin@emeraldgrocers.lk` / `Admin@123456`.
- Admin pages show the mock catalogue read-only. **Saving changes requires a real database.**

To use a real database again, set `DATABASE_URL` (see section 6) and redeploy.
No code changes are needed — the mock data simply stops being used.

---

## 6. Production Deployment (Vercel & PostgreSQL)

### 1. Database Setup (Hosted PostgreSQL)
Create a PostgreSQL database on any provider such as [Neon](https://neon.tech), [Supabase](https://supabase.com), or [Railway](https://railway.app). Copy your connection string:
```
DATABASE_URL="postgresql://user:password@ep-host.region.pooler.neon.tech/neondb?sslmode=require"
```

### 2. Switch Prisma Schema to PostgreSQL
Run the automated switch script:
```bash
npm run db:postgres
```
This updates `prisma/schema.prisma` with `provider = "postgresql"` and `Decimal(10,2)` monetary types.

Push the schema or apply migrations:
```bash
npx prisma db push
node prisma/seed.js
```

### 3. Deploy on Vercel
1. Import this repository into Vercel.
2. In Project Settings > Environment Variables, add:
   - `DATABASE_URL`: Your hosted PostgreSQL connection string
   - `SESSION_SECRET`: A secure random 32+ character string
   - `NEXT_PUBLIC_SITE_URL`: Your production domain (e.g. `https://emeraldgrocers.lk`)
   - `CLOUDINARY_CLOUD_NAME` (Optional): Cloudinary cloud name
   - `CLOUDINARY_API_KEY` (Optional): Cloudinary API key
   - `CLOUDINARY_API_SECRET` (Optional): Cloudinary API secret
3. Deploy! Vercel runs `prisma generate` during `postinstall` and builds the static & dynamic serverless routes cleanly.

---

## 7. Mandatory In-Store Purchase Notice

Every page prominently displays the required business notice:

> *"Product prices and availability may change. Please visit our supermarket to purchase products. Online ordering is not available."*
#   E m e r a l d - G r o c e r s - P r e m i u m - S u p e r m a r k e t - W e b - S i t e  
 

## Adding this project to GitHub

If you want to version‑control the site or share it with collaborators, follow these steps:

1. **Create a new, empty repository on GitHub** (do not initialize with a README).
2. In the project root run:
   ```powershell
   git init
   git add .
   git commit -m "Initial commit – supermarket website"
   git remote add origin <YOUR_GITHUB_REPO_URL>
   git push -u origin main   # or master if that is your default branch
   ```
3. Verify the files appear on GitHub – you should see `src/`, `prisma/`, `public/`, the `README.md` you are reading now, and the custom `favicon.svg`.
4. For future work, create feature branches (`git checkout -b feature/xyz`) and open Pull Requests.
5. **Never commit the `.env` file**; keep secrets in GitHub’s *Settings → Secrets*.

---

For a complete guide on how the project is set up, see the **Project Overview** section above.
#   E m e r a l d - G r o c e r s - P r e m i u m - S u p e r m a r k e t - W e b - S i t e  
 #   E m e r a l d - G r o c e r s - P r e m i u m - S u p e r m a r k e t - W e b - S i t e  
 #   E m e r a l d - G r o c e r s - P r e m i u m - S u p e r m a r k e t - W e b - S i t e  
 #   E m e r a l d - G r o c e r s - P r e m i u m - S u p e r m a r k e t - W e b - S i t e  
 #   E m e r a l d - G r o c e r s - P r e m i u m - S u p e r m a r k e t - W e b - S i t e  
 #   E m e r a l d - G r o c e r s - P r e m i u m - S u p e r m a r k e t  
 "# Emerald-Grocers-Premium-Supermarket" 
"# Emerald-Grocers-Premium-Supermarket-Web-Site" 
"# Emerald-Grocers-Premium-Supermarket-Web-Site" 
