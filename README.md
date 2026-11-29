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
- Responsive desktop and phone layouts

## Stack
- Frontend: static HTML/CSS/JavaScript
- Hosting and Git deployments: Vercel
- Authentication and database: Supabase
- Billing: not connected; Stripe intentionally deferred until plans and pricing are validated

## Repository layout
- `index.html` — current MVP frontend
- `supabase/schema.sql` — schema baseline matching the connected Supabase project

## Deployment
The GitHub repository `programyst22/bauklar-de-pro` is connected to Vercel project `bauklar-de-pro-app`. Pushes to `main` trigger production deployments.

## Language status
The current interface is German. The account selector contains a Russian placeholder, but a complete Russian translation is not yet implemented. Do not market the app as fully bilingual until that work is complete.

## Security
- Browser code uses only the Supabase publishable key.
- Row Level Security is enabled for all exposed application tables.
- Policies restrict rows to the signed-in owner.
- Never commit service-role keys, Stripe secrets, or other server credentials.

## Important calculation note
Material consumption and productivity values are editable starting estimates, not guaranteed norms. Verify them against manufacturer technical data, substrate, site conditions and your own measured productivity. Offer prices are planning calculations, not tax advice or a legally reviewed quotation. The app is not accounting or tax software.


## v1.1 — geometry and live pricing
- `bauklar-v11.js` adds wall/ceiling takeoff, opening deductions, drywall layer count, stud spacing, board dimensions, block dimensions and editable package sizes.
- `api/prices.js` proxies BAUHAUS product search through API.SH. Set `APISH_API_KEY` as a Vercel environment variable; never expose the provider key in browser code.
- Price search is optional. Manual prices remain usable if the provider is unavailable.
- Retailer coverage in this release: BAUHAUS through API.SH. HORNBACH/OBI have no verified public official product-price API in this implementation. Trade wholesalers can later be added via IDS Connect, BMEcat or DATANORM with partner credentials/catalog data.
- Quantity calculations are planning estimates, not engineering design. Validate profiles, fasteners, mortar consumption and block selection against the chosen manufacturer's system sheets and applicable standards.
