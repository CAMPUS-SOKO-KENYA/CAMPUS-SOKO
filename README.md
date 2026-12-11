# Campus Soko 🇰🇪

A Kenya-wide student marketplace for universities, colleges and TVET institutions. Built with Next.js, Supabase and a Safaricom Daraja M-Pesa integration scaffold.

## Included
- Responsive marketplace with search and campus/category filters.
- Student email/password registration and login.
- Student profile metadata: institution, county and phone.
- Supabase-backed listings, listing detail pages and seller dashboard.
- Buyer-to-seller message submission.
- Supabase row-level security schema and listing image storage bucket.
- Daraja STK Push route and callback event logging scaffold.
- Kenya counties and CUE university reference directory.

## Local setup
1. Install Node.js 20+.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local`.
4. Create a Supabase project and fill in `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
5. Run `supabase/schema.sql` in the Supabase SQL Editor.
6. Configure Supabase Auth site URL and email redirect URLs.
7. Run `npm run dev`, then open http://localhost:3000.

## M-Pesa
Create a Safaricom Daraja app and begin with sandbox credentials. Set the environment variables in `.env.local`. Configure a publicly reachable HTTPS callback ending in `/api/mpesa/callback`. Test in sandbox before requesting production access. Never expose consumer secrets, passkeys or the Supabase service-role key in browser code.

The callback stores provider callback events for reconciliation. It does not yet mark orders as paid or automatically release goods. Add idempotency, transaction reconciliation and an order lifecycle before taking real payments.

## Deploy
Import this repository into Vercel, add environment variables, deploy, then set the Supabase Auth Site URL and Daraja callback URL to the deployed domain.

## Production checklist
- Keep service-role credentials server-only.
- Configure email confirmation, rate limits and abuse protection.
- Test RLS with separate student and administrator accounts.
- Add image upload UI, file validation and moderation.
- Implement campus verification, moderation, reports and account recovery.
- Add orders and verified payment reconciliation before enabling checkout.
- Publish privacy policy, terms, refunds/disputes process and support contacts.
- Never grant admin roles through public signup.
- The directory is a reference list, not evidence of institutional partnership or student enrolment. Verify each institution/campus before onboarding.

## Status
This is a working application foundation, not yet a fully launched marketplace. Live functionality requires Supabase configuration and deployment secrets. M-Pesa remains a scaffold and must stay in sandbox until tested and reconciled.
