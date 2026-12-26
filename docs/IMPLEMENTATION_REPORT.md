# Implementation report — Lost in the North

Date: 3 December 2026 · Branch: `staging` · Nothing has been committed or deployed. See [AUDIT.md](AUDIT.md) for the findings behind this work.

## Do these before deploying

1. **Rotate `JWT_SECRET`.** The secret in use matched a fallback value that is committed in git history, so anyone with the repository could forge admin tokens.
2. Make sure `JWT_SECRET`, `SUPABASE_URL` and the Supabase service key are set on the host. The built-in fallbacks were removed.
3. Apply the new index migration yourself: `npx prisma migrate deploy`. It only creates indexes and was applied only to a throwaway local database.
4. Check that the production admin account does not use the old seed password. Admins will need to sign in again once.

## UI/UX redesign

The brand colours and typography are kept. Colours, radii and shadows are now defined once as tokens in `app/globals.css`, with shared header, card, form, modal, empty-state and loading components.

**Redesigned pages:** home, tours, trekking, hotels, car rental, the four detail pages, custom trip, track booking, admin login, dashboard, tours, trekkings, hotels, cars, bookings and custom trips, plus header, mobile menu and footer. **New:** About, Contact, 404 and error pages. There is no blog and there are no visitor accounts, so none were redesigned.

## Frontend

- Working search, filters and sorting on all listing pages, with shareable URLs and empty states.
- One detail layout, one booking flow with validation, and one admin CRUD screen replace duplicated copies.
- Fixed: admin list fields saved as a single item, dead links and buttons, a newsletter form that pretended to subscribe, booking progress for pending and cancelled bookings, placeholder text from another destination on the tracking page, broken images.
- Accessibility: labelled fields, keyboard-usable tabs, gallery and dialogs, skip link, reduced-motion support.

## Backend and security

- The four catalogue APIs share one implementation; inputs are validated with zod; errors no longer leak internals.
- Prices are calculated on the server. Booking numbers are safe under concurrent requests.
- No fallback secrets; separate access and refresh tokens; refresh tokens stored hashed and revoked on logout.
- Rate limiting on login, booking, tracking and custom trips; uploads checked by file content; security headers.
- New endpoints: `POST /api/admin/logout`, `GET /api/admin/stats`. List endpoints accept optional `page` and `limit`. Existing response shapes are unchanged.
- Database indexes added for the common list and filter queries.

## Performance (local production build)

| Page (desktop) | Transfer before → after | JavaScript before → after |
| --- | --- | --- |
| Home | 1660 → 614 KB | 237 → 172 KB |
| Tours | 1975 → 608 KB | 237 → 175 KB |
| Hotels | 3617 → 597 KB | 237 → 175 KB |
| Cars | 2852 → 564 KB | 237 → 175 KB |
| Tour detail | 1204 → 433 KB | 246 → 189 KB |

| Build output | Before | After |
| --- | --- | --- |
| Client JavaScript | 1,069 KB | 909 KB |
| CSS | 84 KB | 63 KB |

Largest contentful paint with a warm image cache was 190–810 ms locally (before: 210–2000 ms). On the **first** request after a deploy, images are optimised on demand and some pages were slower than before (home 4.0 s, cars 2.8 s). These are local lab figures, not real-user measurements. Layout shift was 0.

## Dependencies

- **Removed:** @radix-ui/react-select, @radix-ui/react-toast, @stripe/react-stripe-js, @stripe/stripe-js, @supabase/ssr, @hookform/resolvers, date-fns, class-variance-authority, framer-motion, clsx, tailwind-merge.
- **Upgraded:** next and eslint-config-next 16.4.6, zod, axios. **Added:** none.

## Files

Use `git status` for the full list.

- **Created:** `components/{ui,booking,detail,listing,custom-trip}/`, shared admin components, `hooks/`, new modules in `lib/` and `services/`, About, Contact, error, 404 and robots files, the two admin endpoints, the index migration, `tests/`, `docs/`, `.env.example`.
- **Removed:** the four `*DetailClient.tsx` files, `components/shared/{BookingModal,Button,Card,Input,LoadingSpinner}.tsx`, `lib/api.ts`, `lib/validate.ts`, duplicate `postcss.config.js`.

## Tests

| Check | Result |
| --- | --- |
| TypeScript | pass |
| ESLint | 0 problems (before: 93 errors, 12 warnings) |
| Production build | pass |
| `npm audit` | 0 vulnerabilities (before: critical and high) |
| API tests (`npm run test:api`) | 28 of 28 pass |
| Browser flows (temporary script, not in the repo) | 13 of 13 pass, desktop and mobile; all test records removed |

Console messages during these runs came from the test itself: blocked email delivery, a wrong tracking email, a wrong password, an invalid admin form and unknown addresses.

**Not tested:** real email delivery (blocked on purpose), real image upload to Supabase, and anything against the production database.

## Remaining issues

- `public/image` holds about 150 MB that the source code does not reference. It was left in place because database records might point to it.
- The rate limiter is per server instance and relies on the host's client-IP headers.
- The existing database may contain a broken Toyota Land Cruiser V8 image (fixed only in the seed file) and list fields saved as one item; re-saving a record in admin repairs the latter.
- Hotel price is multiplied by the number of people. This was kept; confirm it is intended.
- Statistics, testimonials, trust badges and payment-method labels are unverified content.
- No privacy, cancellation-policy or FAQ pages, and no social media addresses (links appear once added in `lib/site.ts`).
- The newsletter opens an email draft; a real sign-up needs a mailing service.

## Recommendations

Server-side booking emails, online payments, a shared rate-limit store, automated browser tests in CI, and restricting EmailJS to your domain.
