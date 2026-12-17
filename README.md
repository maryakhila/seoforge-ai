# SEOForge AI — Autonomous Multi-Agent SEO Agency Management System

GitHub-ready starter project for the college MVP. It contains a React + Vite dashboard, the exact eight-agent roster, proposal draft workflow, Supabase relational schema, and server-side Gemini Edge Function scaffolds.

## Important: what is working now vs. what needs credentials

**Works locally without external credentials**
- Responsive SaaS-style dashboard and navigation
- Exactly eight AI employee role definitions (AGT-01 to AGT-08)
- Local task queue preview and task search
- Proposal draft form and preview-mode feedback
- Integration status page and setup guidance
- Supabase SQL schema and Edge Function source scaffolds

**Requires your own accounts/API credentials and further setup**
- Persistent login and client-specific access
- Real Apify lead discovery
- Gemini agent execution through deployed Edge Functions
- Gmail sending and Google Sheets synchronization
- GA4 / Search Console reporting
- PDF proposal export and email delivery
- Stripe Checkout, webhooks, invoices and subscription state
- Live backlink Domain Rating (requires a licensed provider such as Ahrefs/Semrush/Moz)

The dashboard deliberately displays `—` instead of fabricated business metrics. Do not present preview/local data as real company data.

## 1. Run on your computer

Install Node.js 20+.

```bash
npm install
cp .env.example .env
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`).

## 2. Upload to GitHub

1. Create a new empty GitHub repository named `seoforge-ai`.
2. Extract this ZIP.
3. Upload the extracted project files/folders to the repository root (not the ZIP file itself).
4. Commit the files.
5. For a live frontend, use Vercel/Netlify (recommended) or configure GitHub Pages for a static Vite build.

### GitHub Pages note
GitHub Pages hosts the static frontend only. It cannot safely run Gemini, Apify, Gmail, Stripe webhooks or private database operations. Those must run server-side (Supabase Edge Functions or another backend host).

## 3. Connect Supabase

1. Create a Supabase project.
2. Open **SQL Editor** and run `supabase/migrations/001_initial_schema.sql`.
3. Copy the project URL and anon/public key into `.env` using the names in `.env.example`.
4. Never put the Supabase service-role key in frontend code or GitHub.
5. Review and complete client-scoped Row Level Security policies before storing real client data. The included policies are a starter Super Admin policy, not a finished multi-tenant security review.

## 4. Deploy the Gemini agent function

Install the Supabase CLI and link your project:

```bash
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase secrets set GEMINI_API_KEY=YOUR_GEMINI_API_KEY
supabase functions deploy run-agent
supabase functions deploy generate-proposal
```

Before public deployment, add JWT verification/role checks and write agent task inputs/outputs to the database. Agent output is returned as `needs_review`; it is not permission to publish, email or spend money.

## 5. Integrations to add

| Feature | Provider | Notes |
|---|---|---|
| Lead generation | Apify Google Maps actor | Use permitted data, deduplicate, respect actor/provider terms |
| AI employees | Gemini API | Same model can power role-specific agent prompts |
| Email | Gmail API OAuth | Send only admin-approved messages |
| Sheets | Google Sheets API OAuth | Sync only authorized workspace data |
| SEO KPIs | GA4 + Search Console APIs | Client must grant access |
| Technical SEO | PageSpeed Insights + approved crawler | Crawl only sites you are authorized to assess |
| Billing | Stripe test mode | Use Checkout + signed webhooks; never store card data |
| Backlink DR | Ahrefs / Semrush / Moz | Requires provider access; never invent DR values |

## 6. Agreed eight AI employees

1. AGT-01 — SEO Director / Project Manager
2. AGT-02 — Lead Generator / Marketing Agent
3. AGT-03 — SEO Strategist / Consultant
4. AGT-04 — SEO / Web Analytics Specialist
5. AGT-05 — SEO Specialist / Executive
6. AGT-06 — Technical SEO Specialist
7. AGT-07 — SEO Content Writer / Strategist
8. AGT-08 — Link Building / Digital PR Specialist

The central orchestrator is a backend workflow component, not a ninth AI employee. Local SEO, e-commerce SEO and AI/AEO/GEO are specialties handled by the relevant existing agents.

## 7. Required approval flow

- Lead discovery and proposal drafting may happen before client approval.
- The admin reviews and approves the proposal before it is sent.
- Client approval is required before project fulfillment tasks begin.
- Public publishing, outreach, website changes and payment-related actions require explicit authorization.
- Record every agent run, approval, external API call and failure in `audit_logs`.

## 8. Core database tables

The schema includes `leads`, `clients`, `projects`, `agents`, `proposals`, `agent_tasks`, `deliverables`, `subscriptions_invoices`, `audit_logs`, and `api_usage`.

## Current MVP boundary

This is a GitHub-ready foundation, not a fully production-integrated agency platform yet. The real provider connections, OAuth consent, webhook verification, client portal access rules, PDF generation and automated task orchestration must be configured and tested with your own accounts before claiming those features are live.
