# Wishwell

**Small acts. Real change.**

Wishwell is a needs-based sponsorship platform. People share specific needs, and sponsors can support the purchase of a particular item or service.

## Active application and migration

The root of this repository still contains the original GitHub Pages MVP. The new full-stack application is being built in the **web/** directory using Next.js App Router, React, TypeScript, Node.js and Supabase SSR.

- Existing site: root-level index.html, styles.css, app.js, admin.html.
- New application: web/
- Existing data/auth: Supabase PostgreSQL and Supabase Auth (preserved; additive migrations are tracked in `supabase/migrations` and applied separately).
- New deployment target: Vercel with Root Directory set to web.
- Do not switch production traffic from GitHub Pages until the migration checklist below is complete.

## Current features in the original MVP

- Responsive public website.
- Supabase email/password authentication.
- User profiles with display names.
- Need submission with moderation workflow.
- Public feed of published needs.
- Category filtering and text search.
- Individual need detail pages.
- Admin dashboard for reviewing submitted needs.
- Secure moderation through a Supabase RPC function.
- Moderation audit logs.

## Migration status

The Next.js application now includes the public homepage/feed with category filters and search, published request detail pages, public person profiles, Supabase cookie-based SSR clients, email/password sign-in and sign-up, auth callback, sign-out, request submission into the existing moderation queue, a recipient dashboard, a first admin moderation workspace using the existing secure RPC, and supporter saved requests with owner-scoped RLS.

Completed on 2026-12-03: read-only audit of live RLS policies, table/column grants and privileged functions; applied least-privilege grants and restricted trigger-function execution; verified anonymous and authenticated published-feed reads and confirmed clients cannot update status or reviewer fields. Supabase still reports leaked-password protection disabled; the authenticated-only moderation RPC remains an intentional SECURITY DEFINER function with an internal admin check.

Still required before cutover: profile editing, verified support history, request updates and evidence, full RU/BE localization, complete moderation and account-management parity, mobile/accessibility QA, remaining security hardening, production environment configuration, and Vercel deployment verification.

## Payments and financial operations

Payments are currently disabled. The platform does not yet process sponsorships, collect fees, hold funds or distribute payouts. No live payment provider is integrated.

## Security and privacy

- Supabase Row Level Security remains the authority for data access.
- `needs` uses least-privilege column grants: public clients cannot read moderation metadata or write review fields; authenticated users cannot change ownership or moderation decisions.
- Public profile reads are limited to the intended public fields. The `is_admin()` JWT helper runs as SECURITY INVOKER; account-creation trigger execution is not exposed as an RPC.
- The moderation RPC remains SECURITY DEFINER by design: it is callable only by authenticated users and independently checks the trusted `app_metadata.role` claim before changing a pending request and writing its audit record.
- Server-side routes/actions must verify the authenticated user before privileged operations.
- The frontend uses only the Supabase publishable key.
- Never expose Supabase service-role keys or other secrets in frontend code or public environment variables.
- Never place identity, medical or bank documents in public storage.

## Before launch

- Integrate a legally suitable payment provider.
- Implement payment and payout workflows.
- Add identity and need verification procedures.
- Improve fraud prevention and reporting.
- Complete security and access-control testing.
- Review applicable legal, tax, privacy, KYC/AML and sanctions requirements.
- Test the full experience on desktop and mobile.

**Wishwell is an MVP under active development, not a production-ready financial or charitable marketplace.**
