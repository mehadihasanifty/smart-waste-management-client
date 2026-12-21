
<div align="center">

# Wastoria
### Smart Waste Management · Client

**From a pickup request to a useful next life for every material.**

[![Next.js](https://img.shields.io/badge/Next.js-16.5-111111?logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![License](https://img.shields.io/badge/Project-private-245B43)](#)

*A clean, role-aware web experience for customers, collection operators, and administrators.*

</div>

---

## The idea

Wastoria connects people who need waste collected with operators who can collect and process it. The client gives each participant a focused workspace while keeping the shared collection journey visible from request through recycling.

| Role | Their part in the journey |
| --- | --- |
| **Customer** | Choose active categories and a service area, request pickup, follow progress, and pay the final fee. |
| **Operator** | Review assigned work, confirm a schedule, record collected weights, and report recycling outcomes. |
| **Administrator** | Manage the service network, review requests, assign operators, and monitor platform activity. |

## A request, all the way through

~~~mermaid
flowchart LR
    A[Customer submits request] --> B[Admin reviews and assigns]
    B --> C[Operator schedules pickup]
    C --> D[Operator records collected weights]
    D --> E[Final fee is calculated]
    E --> F[Customer pays]
    F --> G[Operator records recycling]
    G --> H[Request completed]
~~~

Request status and payment status are displayed as separate pieces of information. A request can be awaiting payment while its payment status remains unpaid.

## What you can do

### Explore without signing in

- Learn about the collection service and accepted waste categories.
- Open the recycling assistant for general waste and recycling guidance.
- Create an account or sign in with email and password or Google.

### Customer workspace

- See request counts, collection progress, collected waste, and payments.
- Choose a pickup area, categories, estimated quantities, address, and preferred date.
- Search, filter, sort, and review collection requests.
- Open request details, check the final fee, and continue to payment when due.
- Review payment transactions and update profile information.

### Operator workspace

- View assigned collection requests and collection statistics.
- Confirm pickup schedules and record collection details.
- Enter actual weights and collection notes, then submit recycling information.
- Review the processing state of assigned work.

### Admin workspace

- Review dashboard summaries and activity charts.
- Search and manage collection requests; approve, assign, reassign, reject, or cancel where allowed.
- Manage waste categories and their images, prices, and active status.
- Create and manage operator accounts.
- Manage service areas and review customer accounts.

## How the two apps work together

~~~mermaid
flowchart TB
    Browser[Wastoria client in the browser]
    Next[Next.js App Router]
    AuthPath[Same-origin /api/auth/*]
    API[Express API]
    Mongo[(MongoDB)]
    Stripe[Stripe]
    Gemini[Gemini]
    Cloudinary[Cloudinary]

    Browser --> Next
    Next --> AuthPath
    AuthPath -->|Next.js rewrite| API
    Browser -->|JWT-protected API requests| API
    API --> Mongo
    API --> Stripe
    API --> Gemini
    API --> Cloudinary
~~~

Better Auth requests use the client origin's `/api/auth/*` path. Next.js proxies those requests to Express so the browser can use a first-party session cookie. Other protected API calls receive a Better Auth JWT and send it to Express as a bearer token.

## Technology

- **Framework:** Next.js App Router, React, TypeScript
- **Styling:** Tailwind CSS
- **Authentication:** Better Auth React client
- **Forms and validation:** React Hook Form, Zod
- **Charts and motion:** Recharts, Motion
- **Icons and feedback:** Lucide React, Sonner

## Start the client

### Requirements

- Node.js 20+
- npm
- The Wastoria Express server running locally or a reachable deployed API

### Install and run

~~~bash
npm install
npm run dev
~~~

Open [http://localhost:3000](http://localhost:3000).

Create `.env.local` in the client root:

~~~env
NEXT_PUBLIC_API_URL=http://localhost:5000
~~~

For production, set `NEXT_PUBLIC_API_URL` to the Express server origin. The same value drives the auth rewrite in `next.config.ts`; redeploy the client after changing it.

> Keep server credentials out of this project. MongoDB credentials, `BETTER_AUTH_SECRET`, Google Client Secret, Stripe Secret Key, Gemini API key, and Cloudinary API secret belong in the server environment.

## Routes at a glance

| Experience | Routes |
| --- | --- |
| Public | `/`, `/services`, `/waste-categories`, `/assistant` |
| Account | `/login`, `/register`, `/auth/redirect` |
| Customer | `/dashboard`, `/dashboard/request-pickup`, `/dashboard/requests`, `/dashboard/requests/[id]`, `/dashboard/payments`, `/dashboard/payments/return`, `/dashboard/profile` |
| Operator | `/operator/dashboard`, `/operator/requests`, `/operator/requests/[id]`, `/operator/recycling`, `/operator/dashboard/profile` |
| Admin | `/admin/dashboard`, `/admin/requests`, `/admin/requests/[id]`, `/admin/categories`, `/admin/customers`, `/admin/operators`, `/admin/areas`, `/admin/dashboard/profile` |
| Help pages | `/unauthorized`, `/access-denied`, `/500` |

## Project map

~~~text
src/
├── app/          Pages, layouts, role workspaces, and auth callback
├── components/   Public sections, dashboard UI, forms, and workflows
├── hooks/        Reusable React hooks
└── lib/          Auth client, API client, roles, and shared helpers
public/
└── image/        Local image assets
next.config.ts    Same-origin auth rewrite and Next.js configuration
~~~

## Commands

~~~bash
npm run dev      # Local development
npm run build    # Production build
npm run start    # Serve the production build
npm run lint     # ESLint
~~~

## Deploy

1. Deploy the Express server and configure its server-only environment.
2. Set the client Vercel project's `NEXT_PUBLIC_API_URL` to the server origin.
3. Deploy the client. The build includes the auth rewrite destination.
4. Register the production Google callback configured by the server.
5. Test email sign-in, Google sign-in, and a protected dashboard request.

For API endpoints, database setup, OAuth, payment, and AI configuration, see the [server README](../smart-waste-management-server/README.md).

### Admin access and first-account setup

Public sign-up cannot create an Admin account. The server README documents the one-time first-Admin bootstrap through a trusted MongoDB owner connection. Do not add an Admin role to the public registration form or pass it from the browser.

The Express API enforces JWT role checks on Admin endpoints. The current Next.js proxy also role-checks `/admin/dashboard/*` and `/admin/requests/*`; `/admin/categories`, `/admin/operators`, `/admin/customers`, and `/admin/areas` do not currently have a matching proxy route guard. Their API calls remain protected by the server and reject non-Admin roles, but those page routes do not receive the same early UI redirect. Adding that UI guard would require a code change, so this documentation records the current boundary without changing the client code.

---

<div align="center">

**Wastoria** · Thoughtful collection. Cleaner communities.

</div>
