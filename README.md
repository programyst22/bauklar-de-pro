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
- Live result-first calculator with animated estimate, ±12% price range, regional coefficients, material/labor/site ancillary costs, overhead, target margin, assumptions, and cost breakdown
- Shareable calculation URLs and browser PDF/print export
- Editable calculator rates and regional factors in Supabase `calculation_config`
- Jest unit tests for the calculation engine, with GitHub Actions syntax checks
- Saved calculation history
- Responsive desktop and phone layouts
- "Signature" design system: quiet-luxury dark workspace (warm obsidian surfaces, champagne-brass accent) with a warm ivory light theme, Fraunces display numerals + Inter UI typography, hairline detailing, SVG line icons, glass top bar, project modal and print-optimized quote export

## Stack
- Frontend: static HTML/CSS/JavaScript
- Hosting and Git deployments: Vercel
- Authentication and database: Supabase
- Billing: not connected; Stripe intentionally deferred until plans and pricing are validated

## Repository layout
- `index.html` — semantic page structure and application entry point
- `styles.css` — responsive interface styles
- `app.js` — Supabase integration, UI state and event handlers
- `calc.js` — pure calculation engine, independent of the DOM
- `calc.test.cjs` — Jest unit tests for calculation logic
- `scripts/check-frontend.cjs` — structural HTML/CSS/asset checks
- `supabase/schema.sql` and `supabase/migrations/` — database schema and migrations

## Development checks
- Run `npm install` once to install the Jest development dependency.
- Run `npm run lint` to check JavaScript syntax and frontend file structure.
- Run `npm test` to execute calculation-engine unit tests.
- Run `npm run check` to execute both checks locally.
- GitHub Actions runs the same checks on pushes to `main` and pull requests.

## Deployment
The GitHub repository `programyst22/bauklar-de-pro` is connected to Vercel project `bauklar-de-pro-app`. Pushes to `main` trigger production deployments.

## Language status
The interface supports German and Russian. The language switch in the top bar and account settings changes the visible interface, remembers the choice in the browser, and applies translations to dynamically rendered calculator content. The translation dictionary is maintained in `i18n.js` and covered by `i18n.test.cjs`. Product names and third-party shop pages may remain in their original language; review all screens before public launch.

## Security
- Browser code uses only the Supabase publishable key.
- Row Level Security is enabled for all exposed application tables.
- Policies restrict rows to the signed-in owner.
- Never commit service-role keys, Stripe secrets, or other server credentials.

## Important calculation note
Material consumption and productivity values are editable starting estimates, not guaranteed norms. Verify them against manufacturer technical data, substrate, site conditions and your own measured productivity. Offer prices are planning calculations, not tax advice or a legally reviewed quotation. The app is not accounting or tax software.
