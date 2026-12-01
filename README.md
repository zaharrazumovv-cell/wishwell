
# Wishwell

**Small acts. Real change.**

Wishwell is a needs-based sponsorship platform. People share specific needs, and sponsors can support the purchase of a particular item or service.

## Current features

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

## Project structure

- `index.html` — public website.
- `styles.css` — visual design and responsive styles.
- `app.js` — frontend logic and Supabase integration.
- `admin.html` — administration and moderation interface.
- `schema.sql` — database schema and security policies.

## Technology

- HTML, CSS and JavaScript.
- Supabase PostgreSQL database.
- Supabase Authentication.
- Supabase Row Level Security.
- GitHub Pages hosting.

## Moderation workflow

1. A registered user submits a need.
2. The need receives `pending_review` status.
3. An administrator reviews the submission.
4. The administrator can publish or reject it.
5. Moderation actions are recorded in `audit_logs`.

## Payments and financial operations

Payments are currently disabled.

The platform does not yet process sponsorships, collect fees, hold funds or distribute payouts. No live payment provider is integrated.

## Security and privacy

- Public users can access published needs.
- Users can manage their own profiles and submissions within permitted policies.
- Administrative actions are protected by database-side authorization.
- The frontend uses a public Supabase publishable key.
- Never expose Supabase service-role keys or other secrets in frontend code.

## Before launch

The following work remains necessary:

- Integrate a legally suitable payment provider.
- Implement payment and payout workflows.
- Add identity and need verification procedures.
- Improve fraud prevention and reporting.
- Complete security and access-control testing.
- Review applicable legal, tax, privacy, KYC/AML and sanctions requirements.
- Test the full experience on desktop and mobile.

**Wishwell is an MVP under active development, not a production-ready financial or charitable marketplace.**
