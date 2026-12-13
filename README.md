# SOFIA LANGUAGES

**"Learn Languages. Open New Worlds."**

Complete online language academy platform built for Sofia (Errachidia, Morocco), supporting **French**, **English**, **Spanish**, and **German** across **Beginner**, **Intermediate**, and **Advanced** levels, with a multilingual interface (**French**, **English**, and **Arabic with full RTL**).

## Tech Stack (Free-First & Open-Source)
- **Framework**: Next.js 16 (App Router, TypeScript)
- **Styling**: Tailwind CSS
- **Database**: SQLite via Prisma ORM (`prisma/dev.db`) — zero-cost local DB, easily switchable to PostgreSQL (Neon/Supabase free tier) or Turso
- **Auth & Security**: `bcryptjs` password hashing, `jose` signed JWT `HttpOnly` cookies, `zod` server-side validation, Role-Based Access Control (`STUDENT` / `ADMIN`)
- **Email (Optional)**: `nodemailer` (activates automatically when SMTP environment variables are configured)

## Quick Start

1. **Install dependencies**:
   ```bash
   npm install
   ```
2. **Configure environment variables** in `.env`:
   - `DATABASE_URL="file:./dev.db"`
   - `JWT_SECRET="<strong-random-secret>"`
   - `ADMIN_EMAIL="sofia@sofialanguages.com"`
   - `ADMIN_PASSWORD="<your-secure-admin-password>"`
3. **Initialize & seed the database**:
   ```bash
   npx prisma generate
   npx prisma db push
   node prisma/seed.mjs
   ```
4. **Run locally**:
   ```bash
   npm run dev
   ```
   Or build and run in production mode:
   ```bash
   npm run build
   npm run start
   ```

## Timezone
All live lesson schedules and booking times use Morocco's local timezone: `Africa/Casablanca`.
"# SOFAI" 
"# sophiaassociation" 
"# sophiaassociation" 
