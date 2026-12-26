# Project audit — Lost in the North

Audit of the code on branch `staging` (commit `aa67933`), before any changes.

## Architecture

Single Next.js 16 App Router application (React 19, Tailwind 4, TypeScript).
Public pages are server components that query PostgreSQL (Supabase) through Prisma 5.
API route handlers under `app/api` serve the booking forms and the admin panel.
Auth is admin-only JWT (access + refresh token) kept in `localStorage`.
Images are uploaded to Supabase Storage; booking e-mails are sent from the browser with EmailJS.
There is no separate backend service and there were no automated tests.

## Baseline

| Check | Result |
| --- | --- |
| `tsc --noEmit` | passes |
| `eslint` | 105 problems (93 errors, 12 warnings) |
| `next build` | passes |
| `npm audit --omit=dev` | critical (`next`), several high |
| Automated tests | none |

## 1. Critical

| # | Issue | Where |
| --- | --- | --- |
| C1 | The live `JWT_SECRET` is hardcoded as a fallback and committed to git. Admin tokens can be forged. | `lib/jwt.ts` |
| C2 | Refresh tokens are hashed with bcrypt, which only reads 72 bytes. All JWTs of one user share those bytes, so any old refresh token *or access token* is accepted as a refresh token. | `api/admin/login`, `refresh` |
| C3 | `numberOfPeople` accepts negative numbers, producing negative booking totals. Add-on ids can be repeated. | `api/bookings` |
| C4 | The unauthenticated custom-trip endpoint uploads any file of any type or size to public storage. | `api/custom-trips`, `lib/storage.ts` |
| C5 | Listing pages and home are prerendered once and never revalidated. Admin changes do not appear until a redeploy; a database outage at build time ships an empty site. | `app/page.tsx`, listing pages |
| C6 | `next@16.1.4` has critical published advisories. | `package.json` |

## 2. High

- Hero search sends `?search=` to `/tours`, which ignores it. Trekking search, tag buttons, select and "Quick Book" do nothing.
- Admin list fields (included, excluded, highlights, tags) are saved as one single item instead of a list.
- Admin "main poster image" is uploaded but never shown on tour, hotel or detail pages.
- Booking tracker shows PENDING and CANCELLED bookings as "Confirmed".
- Tracker shows placeholder content to every customer (a Norwegian airport pickup, a fake "active" photo add-on).
- Tracker calls `http://localhost:5000/api` when `NEXT_PUBLIC_API_URL` is unset.
- Newsletter form reports "subscribed" but sends nothing.
- Admin session: the refresh token is never used on page load and is not removed on logout.
- Trekking booking redirects to the tracker with the customer's e-mail in the URL, and the tracker ignores it.
- API errors return raw exception text (including database host names); many auth failures return the wrong status.
- Booking numbers come from `count()+1`: concurrent or post-deletion bookings fail on the unique constraint.
- No rate limiting on login, tracking, booking or custom-trip endpoints.
- `prisma/seed.js` creates an admin with a published default password. Check production does not still use it.

## 3. Medium

- Four CRUD APIs and four admin pages are near-identical copies.
- The homegrown validator checks little on updates; `zod` is installed but unused.
- Many Tailwind classes silently do nothing (`bg-teal/90`, `from-dark`, `bg-main`, ...), including the admin login background.
- Unlayered `.btn`, `.card`, `.input` CSS overrides Tailwind utilities written next to them.
- Public header, footer and WhatsApp chrome render inside the admin panel.
- No error boundary, custom 404 or loading states; database errors on detail pages become 404.
- No indexes on foreign keys or on the columns used for filtering and sorting.
- No pagination option on list endpoints; the admin dashboard downloads every record to count them.
- Price logic is duplicated between server and two clients, and the trekking estimate in the modal is wrong.
- Unused dependencies and dead components.

## 4. Low

- Dead footer links (`#`), missing About and Contact pages.
- Two PostCSS config files; `prisma.config.ts` targets a newer Prisma than installed.
- About 150 MB of images in `public/image` that no source file references.

## 5. Performance bottlenecks

- Most remote images use `unoptimized` or CSS backgrounds at 2070 px: up to 3.1 MB of images on `/hotels`.
- `framer-motion` is shipped for one carousel; booking form code loads before anyone opens it.
- Detail pages are entirely client components.

## 6. UI/UX problems

- Custom-trip header is unreadable (dark text on a grey overlay, no image).
- Broken images (missing placeholder files and dead Unsplash URLs).
- Buttons that do nothing: Share, Download Brochure, Write Review, Live Chat.
- Invented data on trek cards: a struck-through "original price" of 120 %, "Early Bird", a group-size range, and "Up to 6000m+" on every trek.
- Forms lack linked labels; modals have no focus trap or Escape; icon buttons lack names.
- Small grey text below WCAG contrast.

## 7. Security

C1–C4 and C6 above, plus: error detail leakage, account enumeration on admin login,
`next/image` allowing any remote host (open image proxy), missing security headers,
and hardcoded Supabase project URL fallback. SQL injection risk is low (Prisma parameterises);
CSRF does not apply to bearer-token auth. The EmailJS public key is visible by design and
should be restricted to your domain in the EmailJS dashboard.
