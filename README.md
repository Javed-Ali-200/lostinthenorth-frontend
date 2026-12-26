# Lost in the North

Travel and tour website for Northern Pakistan: tours, treks, hotels, car rental, custom trip requests, booking tracking and an admin panel.

**Stack:** Next.js (App Router) · React · TypeScript · Tailwind CSS · Prisma · PostgreSQL (Supabase) · Supabase Storage · EmailJS.

## Setup

```bash
npm install
cp .env.example .env        # then fill in the values
npx prisma migrate deploy   # applies pending migrations to the database in DATABASE_URL
npm run dev
```

`JWT_SECRET` and `SUPABASE_URL` are required; there are no built-in fallbacks.

For a **new, empty** database, `npx prisma db seed` adds sample data and an admin account (`admin@travel.com`). Set `SEED_ADMIN_PASSWORD`, or note the random password it prints.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build and server |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript |
| `npm run test:api` | API integration tests (see below) |

### API tests

The tests create and delete records. Run them only against a local server using a disposable, seeded database:

```bash
ALLOW_WRITE_TESTS=1 ADMIN_EMAIL=admin@travel.com ADMIN_PASSWORD=... npm run test:api
```

## Layout

| Path | Contents |
| --- | --- |
| `app/` | Pages and API routes |
| `components/ui/` | Generic building blocks (image, modal, form field, headers, empty states) |
| `components/{home,listing,detail,booking,bookings,admin,layout,shared}/` | Feature components |
| `lib/data.ts` | Cached read queries used by pages |
| `lib/crud.ts`, `lib/resources.ts` | One implementation of the catalogue API, configured per type |
| `lib/validation/schemas.ts` | Request validation |
| `lib/pricing.ts` | Price rules shared by browser and server |
| `app/globals.css` | Design tokens and shared component classes |

## Documentation

- [Audit](docs/AUDIT.md)
- [Implementation report](docs/IMPLEMENTATION_REPORT.md)
