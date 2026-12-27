# DigiDelivery
Deliver Anything. Track Everything.

React, Vite, TypeScript and Tailwind CSS. Front-end only (Phase 1).

## Install and run
Needs Node.js 22.

    npm ci
    npm run dev       # local development
    npm run build     # type-check, build, create per-page HTML
    npm run preview   # serve the built site

## Deploy to Cloudflare Pages
1. Cloudflare dashboard > Workers & Pages > Create > Pages > Connect to Git.
2. Choose `vikashpathak-in/DigiDelivery`.
3. Framework preset: Vite. Build command: `npm run build`. Output: `dist`.
4. Leave `BASE_PATH` unset. Save and deploy.

`dist/404.html` handles unknown addresses. Headers are in `public/_headers`.

## GitHub Pages (optional)
Set Settings > Pages > Source to GitHub Actions, then run the workflow manually.

## Structure
- `src/components`: layout, forms, cards, loading and error states
- `src/pages`: screens
- `src/data`: text content and page titles

## Not live yet
Booking, tracking, PIN serviceability, accounts, contact delivery, prices and the API.
Before launch, add contact details, a privacy policy and terms.
