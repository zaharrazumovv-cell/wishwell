# Wishwell Next.js application

This is the new application workspace. The existing root-level GitHub Pages site remains intact during migration.

## Stack
- Next.js App Router, React, TypeScript and Node.js runtime
- Supabase PostgreSQL and Auth
- @supabase/ssr cookie-based sessions
- Vercel deployment target

## Local setup
1. Install Node.js 20.9 or newer.
2. Copy .env.example to .env.local.
3. Set NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY and NEXT_PUBLIC_SITE_URL.
4. Run npm install.
5. Run npm run dev and open http://localhost:3000.

## Deployment
Create a separate Vercel project for this repository and set its Root Directory to web. Add the environment variables above in Vercel. Do not change the existing GitHub Pages deployment until the new app has passed authentication, request submission, moderation, mobile and security checks.

Never add a Supabase service-role key to client-side code or public environment variables.
