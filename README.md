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



## v1.2 — measured quantities and multi-retailer prices
- Wall and ceiling takeoff separated; door and window areas deducted using count and dimensions.
- Drywall sheet count uses layer count and board dimensions; CW and UW profile quantities are estimates from entered wall length and spacing.
- Masonry block count uses the selected block face dimensions and wall area.
- Material package content is editable; purchases round up to full packs. Shop prices are item prices; verify the exact package content and adjust the package-size field before accepting the estimate.
- Server-side price proxy supports BAUHAUS via API.SH (`APISH_API_KEY`) and HORNBACH/OBI via Scrappa (`SCRAPPA_API_KEY`). Set keys in Vercel Environment Variables. Each retailer may be independently unavailable; offers do not guarantee local stock or final delivered price.
- Verify consumption and system quantities against manufacturer technical data, actual site measurements, local availability and applicable standards.
