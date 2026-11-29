# BauKlar DE PRO

Mobile-first SaaS for small finishing-trade businesses in Germany.

## Product scope
- Malerarbeiten
- Trockenbau
- Spachtelarbeiten
- Bodenverlegung
- Project management and job costing
- German and Russian UI

## Stack
- Frontend: responsive web application
- Hosting: Vercel
- Database and authentication: Supabase
- Billing: Stripe (planned; not yet enabled)

## Current MVP status
The first frontend prototype is deployed separately on Vercel. This repository is the source-of-truth project repository and is being initialized. Authentication and project data require the Supabase schema and RLS policies to be applied before production use.

## Development
The application is designed mobile-first. Never commit Supabase service-role keys, Stripe secret keys, or other server secrets. Only the Supabase publishable/anon key may be exposed in a browser client when Row Level Security is correctly enabled.

## Important
Material consumption values and productivity rates are editable planning estimates. Users must verify them against manufacturer technical data and their own experience. BauKlar is not accounting or tax-advice software.
