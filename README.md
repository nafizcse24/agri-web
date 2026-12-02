# Shikor (শিকড়) — Discover Local Treasures

**বাংলার ঐতিহ্য, আপনার ঘরে** — A responsive, single-vendor e-commerce platform for selling Bangladeshi traditional foods, agricultural produce, organic items, homemade specialties, and regional handicrafts with nationwide courier delivery and Cash on Delivery (COD).

## Tech Stack
- **Frontend**: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, shadcn/ui, Lucide React
- **Backend / Platform**: Supabase (PostgreSQL, Auth, Storage, Row Level Security)
- **Forms & Validation**: React Hook Form, Zod, `@hookform/resolvers`

## Project Structure
- `src/app/(store)/` — Customer-facing storefront pages
- `src/app/admin/` — Admin dashboard & management pages
- `src/components/` — Reusable UI and domain components
- `src/lib/supabase/` — Browser, Server, Admin, and Proxy Supabase helpers
- `src/lib/validations/` — Zod validation schemas
- `src/lib/utils/` — Formatting and currency (`poisha` / BDT) utilities
- `src/types/` — Database and domain TypeScript types
- `supabase/migrations/` — SQL migrations and RLS policies
- `docs/` — Architecture and database planning documents
- `context.md` — Phase-by-phase engineering context & handoff log

## Setup Instructions

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables** (required from Phase 4 onward)
   ```bash
   cp .env.example .env.local
   ```
   Fill in `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` from your Supabase project settings. Never commit `.env.local` or expose `SUPABASE_SERVICE_ROLE_KEY` in client code.

3. **Run development server**
   ```bash
   npm run dev
   ```

4. **Quality checks**
   ```bash
   npx tsc --noEmit
   npm run lint
   npm run build
   npm run verify:supabase
   npm run verify:phase9
   ```

## Development Phases
Follow `agri_ecommerce_ai_workflow_supabase.txt` one phase at a time:
- [x] **Phase 0**: Project Planning and Foundation
- [x] **Phase 1**: Design System and UI Foundation
- [x] **Phase 2**: Homepage
- [x] **Phase 3**: Product Catalog and Product Details
- [x] **Phase 4**: Supabase Database and Backend Integration
- [x] **Phase 5**: Admin Authentication and Dashboard
- [x] **Phase 6**: Cart and Checkout
- [x] **Phase 7**: Order and Courier Management
- [x] **Phase 8**: Additional Essential Features
- [x] **Phase 9**: Testing, Security and Optimization
- [x] **Phase 10**: Deployment and Production Launch (Pre-Launch Ready — see [`docs/deployment-guide.md`](docs/deployment-guide.md))
- [ ] **Phase 11**: Portfolio and Documentation
