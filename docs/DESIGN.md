# Panthera Listings: requirements, HLD and LLD

Status: draft for review, 18 Dec 2026. Nothing is coded until this is approved.

## 0. Hard truths first

The app is the easy part. You are most likely to fail on the four must-pass gates and on the live walkthrough, not on features.

- **The 48 hours started when their email arrived, not now.** If you are past hour 24, drop extra credit before you drop README or deploy.
- **One bulk commit is an automatic fail.** The repo is built in about 15 to 20 small commits, in order.
- **The walkthrough is the real test.** You must explain every file and make a live change on camera. Read each commit as it lands. Code is kept short and boring on purpose.
- **Deploy early.** A skeleton goes live after the first few commits, not at hour 47.
- **Be honest about AI use** in the README and the email. The walkthrough will expose any gap anyway.

## 1. Requirements breakdown

### Must-pass checks (any one missing = rejected)

- [ ] App runs and the live link works
- [ ] Commit history shows step-by-step work, not one bulk upload
- [ ] Submitted before the deadline (48 h from their email)
- [ ] README explains how to run it

### Features

| # | Feature | Exact requirement | How we meet it |
|---|---|---|---|
| 1 | Listings page | 10+ properties: title, city, locality, BHK, price, area (sq ft), status (Ready / Under construction). Filter by city, BHK, price range. Sort by price. | 12 made-up properties seeded. Filters and sort are URL query params sent to `GET /api/properties`. |
| 2 | Detail page + enquiry form | Name, phone, email, message. Validate. Save to DB. | `/properties/[id]`. One Zod schema checked in the browser and again on the server. `POST /api/enquiries`. |
| 3 | Admin behind login | List all enquiries, mark one as Contacted. | `/admin/login` sets a signed httpOnly cookie. `/admin` lists enquiries. `PATCH /api/admin/enquiries/[id]`. |
| 4 | API | REST or GraphQL between UI and DB. | REST route handlers. Client components only call the API. |
| 5 | Deploy | Vercel / Netlify / Render / AWS. | Vercel + Neon Postgres (free tiers). |

### Scoring rubric mapped to work

| Pts | Criterion | What earns it here |
|---|---|---|
| 3 | Works end to end, deployed | Every feature works on the live URL; demo admin login given in the email |
| 2 | Code quality and structure | Small files, clear folders, shared schema, TypeScript, no dead code |
| 2 | API and DB design | Clean REST paths, correct status codes (400/401/404), enums, indexes on filter columns |
| 1 | Login and validation | Hashed password, httpOnly signed cookie, protected API, server-side validation with field errors |
| 1 | UI and mobile | Responsive Tailwind, filters usable on a phone, empty and loading states |
| 1 | README | Run locally, env vars, seed, deploy, what's next, AI note |

### Extra credit

- [ ] Mobile-first layout (Tailwind is mobile-first by default)
- [ ] SEO meta tags per property page (`generateMetadata` + Open Graph)
- [ ] EMI calculator on the detail page (client-side)

### Submission email

- To shahrukh@pantherainfotech.com, subject `Panthera Skills Test – Full-Stack Developer – <Your Name>`
- Live link, GitHub repo (public or access given), short README, hours spent, what AI was used for

## 2. Stack

| Layer | Choice | Why not the alternative |
|---|---|---|
| Framework | Next.js 15 App Router + TypeScript | UI and REST API in one project and one deploy. React + Express = two deploys + CORS. |
| Styling | Tailwind CSS | Mobile-first by default. |
| DB | PostgreSQL (Neon free tier) | SQLite files do not persist on Vercel serverless, so enquiries would vanish. (Confidence: high.) |
| ORM | Prisma | Readable schema, migrations and seed built in. |
| Validation | Zod | One schema for form and API. |
| Auth | One admin; bcrypt hash in env var; JWT in httpOnly cookie via `jose` | ~60 lines you can explain. NextAuth is overkill for one user. |
| Hosting | Vercel Hobby | Zero config for Next.js; deploy on push. |

Prepared answer for "why not Express?": the brief allows Next.js; route handlers *are* the REST API, and one deploy means fewer moving parts.

## 3. User flow

```mermaid
flowchart TD
    V[Visitor] --> L[Listings page /]
    L -->|change filter or sort| L
    L -->|click card| D[Detail page /properties/:id]
    D --> E[EMI calculator - client only]
    D --> F[Enquiry form]
    F -->|invalid| FE[Show field errors]
    FE --> F
    F -->|valid| P[POST /api/enquiries]
    P -->|201| OK[Thank-you message]
    P -->|400| FE

    A[Admin] --> AL[/admin/login]
    AL -->|wrong creds 401| AL
    AL -->|ok: cookie set| AD[/admin enquiries table]
    AD -->|Mark Contacted| PA[PATCH /api/admin/enquiries/:id]
    PA --> AD
    AD -->|Logout| AL
    X[Anyone without cookie] -->|visits /admin| AL
```

## 4. HLD (architecture)

```mermaid
flowchart LR
    subgraph Browser
      UI[React pages + client components]
    end
    subgraph Vercel["Vercel - Next.js app"]
      MW[middleware.ts<br/>guards /admin and /api/admin]
      PG[Pages - server components]
      API[REST route handlers /api/*]
      LIB[lib: prisma client, auth, zod schemas]
    end
    DB[(Neon PostgreSQL)]
    UI -->|HTTP JSON| API
    UI -->|page requests| MW --> PG
    MW --> API
    PG --> LIB
    API --> LIB --> DB
```

- **Listings, enquiry form and admin table call `/api/*`** from the browser. API handlers call query functions in `lib/`, which call Prisma.
- **The detail page** is a server component using the same `lib/properties.ts` function the API uses, so meta tags ship in HTML.
- **Middleware** checks the admin cookie before any `/admin` page or `/api/admin` route runs.

> Decision to confirm: requirement 4 says "an API between the frontend and the database", read literally. So the **listings page fetches `/api/properties` from the browser** whenever a filter changes; a reviewer can watch it in the Network tab. The **detail page renders on the server** from `lib/properties.ts` so SEO meta tags are in the HTML (extra credit). That is the one place the UI reads the DB without going over HTTP; the README says why. The alternative (everything server-rendered) is faster but risks a reviewer marking down item 4.

## 5. LLD

### 5.1 Database schema (Prisma)

```prisma
enum PropertyStatus { READY  UNDER_CONSTRUCTION }
enum EnquiryStatus  { NEW    CONTACTED }

model Property {
  id        Int            @id @default(autoincrement())
  slug      String         @unique          // for SEO-friendly URLs
  title     String
  city      String
  locality  String
  bhk       Int                              // 1..5
  price     Int                              // whole rupees
  areaSqft  Int
  status    PropertyStatus
  description String
  imageUrl  String?
  createdAt DateTime       @default(now())
  enquiries Enquiry[]

  @@index([city])
  @@index([bhk])
  @@index([price])
}

model Enquiry {
  id         Int           @id @default(autoincrement())
  propertyId Int
  property   Property      @relation(fields: [propertyId], references: [id], onDelete: Cascade)
  name       String
  phone      String
  email      String
  message    String
  status     EnquiryStatus @default(NEW)
  createdAt  DateTime      @default(now())
  contactedAt DateTime?

  @@index([status, createdAt])
}
```

```mermaid
erDiagram
    PROPERTY ||--o{ ENQUIRY : receives
    PROPERTY {
      int id PK
      string slug UK
      string title
      string city
      string locality
      int bhk
      int price
      int areaSqft
      enum status
    }
    ENQUIRY {
      int id PK
      int propertyId FK
      string name
      string phone
      string email
      string message
      enum status
      datetime createdAt
      datetime contactedAt
    }
```

No admin users table: one admin, credentials in env vars. Saying so is a deliberate scope call, and it is the first item under "what I'd do next".

### 5.2 REST API

| Method | Path | Auth | Request | Success | Errors |
|---|---|---|---|---|---|
| GET | `/api/properties` | public | query: `city`, `bhk`, `minPrice`, `maxPrice`, `sort=price_asc\|price_desc` | 200 `{ items: Property[] }` | 400 bad query |
| GET | `/api/properties/[slug]` | public | none | 200 `Property` | 404 |
| GET | `/api/cities` | public | none | 200 `string[]` (for filter dropdown) | none |
| POST | `/api/enquiries` | public | `{ propertyId, name, phone, email, message }` | 201 `{ id }` | 400 `{ errors: {field: msg} }`, 404 property |
| POST | `/api/admin/login` | public | `{ username, password }` | 200, sets cookie | 400, 401 |
| POST | `/api/admin/logout` | admin | none | 200, clears cookie | none |
| GET | `/api/admin/enquiries` | admin | `?status=NEW\|CONTACTED` optional | 200 `{ items: Enquiry & {property:{title}} [] }` | 401 |
| PATCH | `/api/admin/enquiries/[id]` | admin | `{ status: "CONTACTED" }` | 200 `Enquiry` | 400, 401, 404 |

### 5.3 Validation rules (one Zod file, `lib/validation.ts`)

| Field | Rule |
|---|---|
| name | trimmed, 2 to 80 chars |
| phone | Indian mobile: optional `+91`, then 10 digits starting 6 to 9 |
| email | valid email, max 120 |
| message | trimmed, 10 to 1000 chars |
| propertyId | positive integer that exists (checked in DB) |
| listing query | `bhk` int 1 to 5; prices non-negative ints; `minPrice <= maxPrice`; sort in the allowed list |

The form runs the same schema before submit for instant errors; the API runs it again because the browser can be bypassed.

### 5.4 Auth

```mermaid
sequenceDiagram
    participant B as Browser
    participant API as /api/admin/login
    participant MW as middleware
    B->>API: POST {username, password}
    API->>API: compare username to ADMIN_USERNAME, bcrypt.compare(password, ADMIN_PASSWORD_HASH)
    API-->>B: 200 + Set-Cookie admin_session=JWT (httpOnly, Secure, SameSite=Lax, 8h)
    B->>MW: GET /admin (cookie sent)
    MW->>MW: jose.jwtVerify(cookie, AUTH_SECRET)
    MW-->>B: page, or redirect to /admin/login (API routes get 401)
```

- Env vars: `DATABASE_URL`, `ADMIN_USERNAME`, `ADMIN_PASSWORD_HASH`, `AUTH_SECRET`.
- Password never stored in plain text; a `npm run hash-password` script prints the hash.
- Not built (named in "what's next"): rate limiting on login, CSRF tokens beyond SameSite, multiple admins.

### 5.5 Folder structure

```
app/
  page.tsx                      listings + filters
  properties/[slug]/page.tsx    detail, SEO metadata, EMI, enquiry form
  admin/login/page.tsx
  admin/page.tsx                enquiries table
  api/properties/route.ts
  api/properties/[slug]/route.ts
  api/cities/route.ts
  api/enquiries/route.ts
  api/admin/login/route.ts
  api/admin/logout/route.ts
  api/admin/enquiries/route.ts
  api/admin/enquiries/[id]/route.ts
components/
  Filters.tsx  PropertyCard.tsx  EnquiryForm.tsx  EmiCalculator.tsx  EnquiryTable.tsx
lib/
  prisma.ts  properties.ts  validation.ts  auth.ts  format.ts
middleware.ts
prisma/schema.prisma  prisma/seed.ts
scripts/hash-password.ts
```

### 5.6 EMI formula

`EMI = P × r × (1 + r)^n / ((1 + r)^n − 1)`, where P = loan amount, r = annual rate / 12 / 100, n = months. Defaults: 80% of price, 8.5%, 20 years.

## 6. Build plan (one commit each)

1. `chore: scaffold Next.js + TypeScript + Tailwind`
2. `docs: add design doc` (this file)
3. `feat(db): Prisma schema for properties and enquiries`
4. `feat(db): seed 12 made-up properties`
5. `feat(api): GET /api/properties with filters and sort`
6. `feat(api): property by slug and cities endpoints`
7. `feat(ui): listings page with property cards`
8. `feat(ui): filter and sort controls synced to URL`
9. **deploy skeleton to Vercel** (needs your accounts)
10. `feat(ui): property detail page`
11. `feat(validation): shared enquiry schema`
12. `feat(api): POST /api/enquiries`
13. `feat(ui): enquiry form with field errors`
14. `feat(auth): login/logout API, JWT cookie, middleware`
15. `feat(admin): login page`
16. `feat(api): admin enquiries list and mark contacted`
17. `feat(admin): enquiries table with Mark Contacted`
18. `feat: EMI calculator`
19. `feat(seo): per-property metadata`
20. `feat(ui): mobile polish, empty and error states`
21. `docs: README with run steps, next steps, AI note`

## 7. What I need from you

1. How many hours are left on your 48?
2. OK on the stack (Next.js + Prisma + Neon Postgres + Vercel)?
3. OK on the listings page fetching the API from the browser, with the detail page server-rendered for SEO?
4. Your GitHub username and the email you commit with, so commits are in your name.
5. Where on your machine the project should live.
