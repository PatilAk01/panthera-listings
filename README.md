# Panthera Listings

A small property listings app: browse homes, filter by city, BHK and price, open a home to see its details and an EMI estimate, and send an enquiry. An admin logs in to see every enquiry and mark it as contacted.

- **Live:** https://panthera-listings-patil.netlify.app
- **Demo admin login:** given in the submission email (not committed here)
- **Design doc:** [docs/DESIGN.md](docs/DESIGN.md) has the requirements checklist, user flow, architecture (HLD), DB schema, API and auth (LLD)
- **User guide (PDF):** [docs/Panthera-Listings-Guide.pdf](docs/Panthera-Listings-Guide.pdf) explains how to use the app as a buyer and as an admin, every API, and the database tables. Source: `docs/guide/guide.html`

All listings and enquiries are made-up data.

## Features

| Requirement | Where |
|---|---|
| Listings with 12 sample properties, filter by city / BHK / price range, sort by price | `/`, `components/Filters.tsx`, `components/Listings.tsx`, `GET /api/properties` |
| Detail page with validated enquiry form saved to the DB | `/properties/[slug]`, `components/EnquiryForm.tsx`, `POST /api/enquiries` |
| Admin behind login: list enquiries, mark as Contacted | `/admin`, `middleware.ts`, `/api/admin/*` |
| REST API between UI and DB | `app/api/**/route.ts` |
| Extra: mobile-first layout | Tailwind, single column on phones; admin table turns into cards |
| Extra: SEO tags per property | `generateMetadata` in `app/properties/[slug]/page.tsx` |
| Extra: EMI calculator | `components/EmiCalculator.tsx`, `lib/emi.ts` |

## Tech stack

Next.js 15 (App Router) with TypeScript, Tailwind CSS, PostgreSQL with Prisma, Zod for validation, and `jose` for the signed session cookie. It is hosted on Netlify with a Neon Postgres database.

## Run it locally

You need Node.js 20 or later and a PostgreSQL database. Use a local install, Docker, or a free Neon database.

```bash
# 1. Install
npm install

# 2. Configure
cp .env.example .env
#    - set DATABASE_URL
#    - set AUTH_SECRET to a long random string:   openssl rand -base64 32
#    - set ADMIN_PASSWORD_HASH from:               npm run hash-password -- "your-password"

# 3. Create tables and add sample data
npm run db:migrate      # applies prisma/migrations
npm run db:seed         # 12 made-up properties (safe to run twice)

# 4. Start
npm run dev             # http://localhost:3000, admin at /admin
```

To run Postgres with Docker, use `docker run -d -p 5432:5432 -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=panthera postgres:16`. It matches the default `DATABASE_URL` in `.env.example`.

## Deploy (Vercel + Neon)

1. Create a free Neon project and copy its connection string.
2. Import this GitHub repo in Vercel.
3. Add these environment variables: `DATABASE_URL`, `ADMIN_USERNAME`, `ADMIN_PASSWORD_HASH` and `AUTH_SECRET`.
4. Run the migration and seed once against Neon from your machine: `DATABASE_URL="<neon url>" npm run db:deploy && DATABASE_URL="<neon url>" npm run db:seed`.
5. Deploy. Every push to `main` redeploys.

## API

| Method | Path | Auth | Notes |
|---|---|---|---|
| GET | `/api/properties?city=&bhk=&minPrice=&maxPrice=&sort=price_asc\|price_desc` | public | 400 with field errors for a bad query |
| GET | `/api/properties/:slug` | public | 404 if not found |
| GET | `/api/cities` | public | for the city filter |
| POST | `/api/enquiries` | public | 201 `{id}`, 400 `{errors}`, 404 unknown property |
| POST | `/api/admin/login` | public | sets httpOnly cookie; 401 on bad credentials |
| POST | `/api/admin/logout` | admin | clears cookie |
| GET | `/api/admin/enquiries?status=NEW\|CONTACTED` | admin | 401 without session |
| PATCH | `/api/admin/enquiries/:id` | admin | body `{"status":"CONTACTED"}` |

## Project structure

```
app/            pages and API route handlers
components/     client components (filters, form, EMI, admin table)
lib/            DB queries, validation, auth, helpers. All business logic is here.
prisma/         schema, migrations, seed
middleware.ts   protects /admin and /api/admin
docs/DESIGN.md  requirements, HLD, LLD
```

## Design decisions

- **One Zod schema, checked twice.** The enquiry form checks it in the browser so errors show at once. The API checks it again because a browser can be bypassed.
- **The listings page calls the REST API from the browser.** You can see the calls in the Network tab. The detail page is server-rendered from the same query function, so its SEO tags are in the HTML.
- **There is one admin, stored in env vars.** The password is hashed with Node's built-in scrypt. The session is a signed JWT in an httpOnly, SameSite=Lax cookie that lasts 8 hours. A users table would be over-engineering for this scope.
- **Filters live in the URL,** so a filtered search can be shared and the back button works.

## What I would do next

- Rate-limit login and enquiry submits, for example with Upstash Redis, to stop brute force and spam.
- Add property images with uploads to S3 or Cloudinary, and pagination once there are more than a few dozen listings.
- Add an admin users table with roles, notes on each enquiry, and an audit trail of who contacted whom.
- Email or WhatsApp the admin when a new enquiry arrives.
- Add automated tests: unit tests for validation and EMI, API tests for status codes, and a Playwright run of the main flows in CI.
- Add a free-text search over title and locality using Postgres full-text search.

## Use of AI tools

<!-- EDIT THIS SECTION so it is true for you before submitting. -->

I used Claude, an AI assistant, during this test. It helped me turn the brief into a requirements checklist and design doc, and it generated much of the code in small steps. I read, ran and tested each step, made changes, and I can explain every file. The decisions about stack, scope and trade-offs are described above, and I own them.

Time spent: `<fill in hours>`
