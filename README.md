# Wishwell — Supabase-connected MVP

## Included
- Existing Wishwell landing-page design, restyled responsively.
- Supabase Auth email/password registration and login.
- Published stories loaded from `public.needs` and `public.profiles`.
- Authenticated users can submit a need; new records are created with `pending_review` status.
- Category filtering and text search.
- Payments remain disabled.

## Supabase configuration
The browser app uses the project's Project URL and **publishable** key in `app.js`. These are intended for public client-side use. Never put a `service_role` or secret key in this project.

## Run locally
Open `index.html` through a local static server (not `file://`) or deploy the folder to a static host. The Supabase JS client is loaded from jsDelivr.

## Required Supabase Auth setting
In Supabase → Authentication → URL Configuration, set the Site URL to the deployed website URL. Add local development URL(s) to Redirect URLs if needed. Email confirmation may be enabled; in that case, new users must confirm their email before signing in.

## Database assumptions
This client matches the supplied schema and enum values:
- `need_category`: `Education`, `Creative`, `Essential`, `Community`
- `need_status`: new user inserts use `pending_review`; public feed reads only `published`
- profiles are created by the `on_auth_user_created` trigger.

## Important limitations
- No admin moderation UI yet. A submitted need remains pending until an administrator publishes it using a secure admin workflow.
- No payment collection, payouts, 2% fee calculation, escrow, or sponsorship creation.
- No sensitive identity documents are collected.
- No real identity verification or fraud review is implemented.
- Cover image upload is not yet exposed in the form.
- This is an MVP client integration, not a production-ready charitable/financial marketplace. Review legal, privacy, security, payment-provider and sanctions requirements before accepting funds.
