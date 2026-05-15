# Mortgage Scenario Calculator

A Vercel-ready Next.js app for a mortgage loan officer to calculate payments, save client scenarios, compare loan options, and generate public read-only share links.

## Features

- Protected lender dashboard with Supabase email/password auth
- Mortgage payment calculator using the standard principal and interest formula
- Synced purchase price, down payment amount, down payment percent, and loan amount
- Taxes and homeowners insurance divided monthly
- HOA, mortgage insurance, other monthly costs, lender credits, and points/costs
- Side-by-side comparison for up to 3 saved scenarios
- Saved clients and saved scenarios with notes and created dates
- Public read-only client share pages with unique URLs
- Copy summary, email-ready summary, and PDF download
- Compliance disclaimer on shared pages and PDFs
- Responsive Tailwind UI

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Create a local environment file from the template:

```bash
cp .env.example .env.local
```

3. Add your Supabase values to `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

4. In Supabase, open **SQL Editor**, create a new query, paste the contents of [`supabase/schema.sql`](supabase/schema.sql), and click **Run**.

5. Start the development server:

```bash
npm run dev
```

6. Open `http://localhost:3000/login`, create your admin account, then use the dashboard.

## Deploy to Vercel

1. Push this project to a Git repo.
2. Import it into Vercel.
3. Add the same environment variables in Vercel project settings.
4. Set `NEXT_PUBLIC_SITE_URL` to your production domain.
5. Deploy.

## Supabase Auth Notes

The login page supports sign in and account creation. If email confirmation is enabled in Supabase, users will receive a confirmation email and return through `/auth/callback`.

For a single-loan-officer setup, create your account first and keep signups restricted from the Supabase Auth settings if you do not want other users to register.

## Public Share Security

Dashboard tables are protected by row-level security. Public client links do not query the scenario table directly. They call `get_public_scenario(share_slug)`, which returns only client-facing fields and hides private values such as client email and internal notes.

## Database

The Supabase schema is in [`supabase/schema.sql`](supabase/schema.sql). It creates:

- `clients`
- `mortgage_scenarios`
- Row-level security policies
- `get_public_scenario(...)` for read-only public share links

## Compliance Disclaimer

The required disclaimer is centralized in [`lib/constants.ts`](lib/constants.ts) and used by shared pages and PDF/email/copy summaries.
