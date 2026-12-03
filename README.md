# Wishwell

**Small acts. Real change.**

Wishwell is a needs-based sponsorship platform. People share specific needs, and sponsors can support the purchase of a particular item or service.

## Active application and migration

The root of this repository retains the original GitHub Pages MVP as a fallback. The primary full-stack application is the **web/** directory, built with Next.js App Router, React, TypeScript, Node.js and Supabase SSR.

- Existing site: root-level index.html, styles.css, app.js, admin.html.
- New application: web/
- Existing data/auth: Supabase PostgreSQL and Supabase Auth (preserved; additive migrations are tracked in `supabase/migrations` and applied separately).
- New deployment target: Vercel with Root Directory set to web.
- The original Pages site remains available as a fallback until the new deployment passes final browser and account-flow QA.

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

The Next.js application now includes the full public landing page and feed, localized EN/RU/BE experience, category filters and search, request detail pages, public person profiles, email/password sign-in and sign-up, auth callback and sign-out, request submission into the existing moderation queue, a recipient/supporter dashboard with profile editing, saved requests and support-history placeholder, admin moderation with status filters, search and audit history, legacy URL redirects, and the original teal/Manrope visual identity. The application uses the existing Supabase project and its existing users and requests.

Completed on 2026-12-03: read-only audit of live RLS policies, table/column grants and privileged functions; applied least-privilege grants and restricted trigger-function execution; verified anonymous and authenticated published-feed reads and confirmed clients cannot update status or reviewer fields. Supabase still reports leaked-password protection disabled; the authenticated-only moderation RPC remains an intentional SECURITY DEFINER function with an internal admin check.

Still required before public cutover: real verified support history, request updates and purchase evidence, final desktop/mobile visual QA, Supabase Auth redirect-URL allowlisting for the Vercel domain, leaked-password protection, and final security/accessibility review. Payments remain intentionally disabled.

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
