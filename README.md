# BauKlar DE PRO

Mobile-first web app for small finishing-trade businesses in Germany.

## Gewerke
- Malerarbeiten
- Trockenbau
- Spachtelarbeiten
- Bodenverlegung

## MVP functions
- Email/password registration and login via Supabase Auth
- Personal project list with customer and location fields
- Live cost calculator: material quantity, material cost, labor time, labor cost, overhead, target margin, offer price and estimated profit
- Saved calculation history
- Responsive desktop and phone layouts\n- House-construction estimator with live uncertainty range, building-stage breakdown, ancillary costs, region/quality assumptions, shareable links and print-to-PDF

## Stack
- Frontend: static HTML/CSS/JavaScript
- Hosting and Git deployments: Vercel
- Authentication and database: Supabase
- Billing: Stripe Checkout + Customer Portal + signed webhooks; monthly START / PRO / BUSINESS plans

## Repository layout
- `index.html` — mobile-first application frontend and bilingual UI
- `bauklar-v11.js` — geometry and packaging-aware quantity calculations
- `manifest.webmanifest`, `icon.svg`, `sw.js` — installable PWA shell and offline app shell
- `api/` — server-side Stripe billing and retailer price routes
- `supabase/schema.sql` — schema baseline
- `supabase/subscription_entitlements.sql` — subscription access enforcement

## Deployment
The GitHub repository `programyst22/bauklar-de-pro` is connected to Vercel project `bauklar-de-pro-app`. Pushes to `main` trigger production deployments.

## Language status
The interface defaults to Russian and includes a German language option. Static labels, calculator fields, material-system names, pricing UI, account and subscription messages are localized; the selected language is remembered on the device. Official retailer product titles and external provider error details may remain in their original language so users can identify the exact purchasable item and source.

## Security
- Browser code uses only the Supabase publishable key.
- Row Level Security is enabled for all exposed application tables.
- Policies restrict rows to the signed-in owner.
- Never commit service-role keys, Stripe secrets, or other server credentials.

## Important calculation note
Material consumption and productivity values are editable starting estimates, not guaranteed norms. Verify them against manufacturer technical data, substrate, site conditions and your own measured productivity. Offer prices are planning calculations, not tax advice or a legally reviewed quotation. The app is not accounting or tax software.



## v1.2 — measured quantities and multi-retailer prices
- Wall and ceiling takeoff separated; door and window areas deducted using count and dimensions.
- Drywall sheet count uses layer count and board dimensions; CW and UW profile quantities are estimates from entered wall length and spacing.
- Masonry block count uses the selected block face dimensions and wall area.
- Material package content is editable; purchases round up to full packs. Shop prices are item prices; verify the exact package content and adjust the package-size field before accepting the estimate.
- Server-side price proxy supports BAUHAUS via API.SH (`APISH_API_KEY`) and HORNBACH/OBI via Scrappa (`SCRAPPA_API_KEY`). Set keys in Vercel Environment Variables. Each retailer may be independently unavailable; offers do not guarantee local stock or final delivered price.
- Verify consumption and system quantities against manufacturer technical data, actual site measurements, local availability and applicable standards.


## v1.3 — subscriptions (Stripe)
- Monthly plans: START €9.90, PRO €19.90, BUSINESS €39.90.
- Stripe Checkout creates subscriptions; the signed webhook is the source of truth for activation, renewal, failed payment and cancellation.
- Customer Portal provides payment-method and cancellation management.
- START is limited to 3 active projects. Saving projects/calculations requires an active or trialing subscription.
- Live multi-retailer price comparison is available only to active PRO and BUSINESS subscribers.
- PDF offer export and employee/team management are shown as planned follow-up features, not currently available functionality.
- Apply `supabase/subscription_entitlements.sql` to the connected database before enabling checkout.
- Required Vercel environment variables (Preview first): `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY` (or legacy `SUPABASE_SERVICE_ROLE_KEY`), `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_START`, `STRIPE_PRICE_PRO`, `STRIPE_PRICE_BUSINESS`. Existing price providers additionally require `APISH_API_KEY` and `SCRAPPA_API_KEY`.
- Set `APP_BASE_URL` to the approved application URL. In Stripe Customer Portal settings, enable payment-method updates, cancellation, and plan switching for the three monthly Price IDs. Configure Stripe webhook endpoint `/api/billing/webhook` for `checkout.session.completed`, `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`, `invoice.payment_failed`, and `invoice.paid`.
- Do not use live Stripe keys until test-mode checkout, webhook signature verification, subscription status sync, cancellation and entitlement tests pass.


## Preview launch checklist

The preview branch is `feature/bauklar-visual-refresh`. Production is intentionally unchanged.
The Supabase entitlement triggers and `subscriptions.cancel_at_period_end` column have been applied and verified on the connected BauKlar database.

Before enabling paid subscriptions, configure these Vercel Preview variables for the preview branch:
- `STRIPE_SECRET_KEY` (Stripe test key first)
- `STRIPE_WEBHOOK_SECRET`
- `STRIPE_PRICE_START`, `STRIPE_PRICE_PRO`, `STRIPE_PRICE_BUSINESS` (monthly EUR price IDs)
- `SUPABASE_SECRET_KEY` (server-only; never expose to browser)
- `APISH_API_KEY` and `SCRAPPA_API_KEY` (retailer search providers)

Set the Stripe webhook URL to the preview deployment's `/api/billing/webhook` route and subscribe to the event types handled in `api/billing/webhook.js`. Configure the Stripe Customer Portal for plan changes, payment-method updates and cancellation. Run test-mode checkout, webhook, renewal, cancellation and entitlement tests before moving billing to production.

Before public launch in Germany, supply and review the operator's legal identity and contact details for the Impressum, Datenschutz, subscription terms, price/tax disclosure and statutory cancellation flow. These cannot be completed with invented company details.


## v1.4 — Hausbau cost estimator\n- The full app uses a sober graphite/amber palette, reduced shadows and radii, tabular figures, a live result-first trade calculator, and a touch-friendly area slider.
- Added a separate house-construction planning calculator with a live estimate, an editable assumptions module, category breakdown, ancillary construction costs, uncertainty band, shareable URL and print-to-PDF.
- Pure calculation engine is in `calc.js`; editable planning assumptions are in `baukosten-config.js`; automated tests use Node's built-in test runner in `tests/calc.test.js`.
- The current regional factors for Bavaria (1.18) and Saxony (0.92), base rates, quality multipliers and extras are provisional example assumptions, not official state-specific Destatis factors. Validate them against real local quotes before commercial use.
- The national Destatis residential-building construction price index is shown separately as a benchmark (Q3 2026: 141.7, base 2021=100); it is not misrepresented as a Bundesland coefficient.
- PDF uses browser print; saved estimates are stored in the existing calculations table when the user has an active subscription. Share links carry calculator parameters in the URL.
- This is a new residential construction estimator alongside the existing trade calculators; it does not replace the Maler/Trockenbau/Spachtel/Boden calculation flows.
