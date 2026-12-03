# Wishwell Next.js application

This is the primary Wishwell application. The original root-level GitHub Pages MVP is retained as a fallback during the final cutover checks.

## Stack
- Next.js App Router, React, TypeScript and Node.js 22.x
- Supabase PostgreSQL and Auth (the existing project and existing user/request data)
- @supabase/ssr cookie-based sessions
- Vercel deployment

## Product coverage
- Responsive landing page and public request feed
- English, Russian and Belarusian language selector
- Category filters, text search and request detail pages
- Public member profiles
- Email/password sign-up, sign-in, callback and sign-out
- Request submission into the existing moderation queue
- Recipient/supporter dashboard, public profile editing and saved requests
- Support-history placeholder that clearly states payments are not active
- Admin request search, status filters, secure review actions and audit history
- Legacy URL redirects for old request, person, dashboard and admin links

## Local setup
1. Install Node.js 22.x.
2. Copy .env.example to .env.local.
3. Set NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY and NEXT_PUBLIC_SITE_URL.
4. Run npm install.
5. Run npm run dev and open http://localhost:3000.

## Deployment and cutover
The Vercel project uses web/ as its Root Directory. Production and Preview environments require the three public environment variables above. Add the Vercel callback URL to the Supabase Auth redirect allowlist before testing email confirmation.

Do not remove the original GitHub Pages fallback until desktop/mobile browser QA, sign-in, sign-up confirmation, request creation and admin moderation have been checked end to end.

Never add a Supabase service-role key to client-side code or public environment variables. Payments and payouts are intentionally not implemented.
