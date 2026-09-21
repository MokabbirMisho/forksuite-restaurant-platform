# ForkSuite Restaurant Platform

ForkSuite is a reusable, bilingual restaurant ordering and management platform. It combines a German/English customer storefront, an independent Restaurant Owner admin panel, and a shared API backed by MongoDB.

> **Status:** Active development (`v0.1.0-alpha`). The core ordering and administration foundation is working, but the product is not yet approved for a production restaurant launch.

## Applications

| Workspace | Purpose | Local URL |
| --- | --- | --- |
| `sales-website` | Customer-facing website, menu, cart, checkout and guest tracking | `http://localhost:3000` |
| `admin-website` | Protected Restaurant Owner operations and content management | `http://localhost:3001` |
| `backend` | Express API, business rules, authentication and MongoDB persistence | `http://127.0.0.1:4000` |

The two Next.js frontends are independent applications. Neither frontend connects directly to MongoDB or receives database credentials.

## Current capabilities

- Configurable master template for different restaurant deployments
- German and English storefront with one language switcher
- Dynamic menu, categories, products, sizes and extras
- Cart, Delivery/Pickup checkout, authoritative server pricing and cash orders
- Automatic order acceptance and secure guest order tracking
- Restaurant Owner authentication with hashed passwords and server-managed sessions
- Dashboard, order workflow, menu management and guest-customer reporting
- Versioned website content for sliders, About, ordering, gallery and testimonials
- Header, ticker, contact, opening-hours, branding and operational settings
- Administrator list, Primary Owner guardrails and session revocation
- MongoDB Atlas-compatible persistence and idempotent development seed data

See [MVP Version 1](docs/MVP-V1.md), [Technical Architecture](docs/ARCHITECTURE.md), and the [documentation index](docs/README.md) for the approved scope and implementation details.

## Technology

- Next.js 16 and React 19
- TypeScript
- Node.js 24
- Express 5
- MongoDB and Mongoose
- Zod validation
- Node test runner

## Local setup

### Prerequisites

- Node.js 24
- npm 11 or newer
- A MongoDB database (a separate database/account boundary is recommended per restaurant deployment)

### Install

```bash
git clone <your-private-repository-url>
cd forksuite-restaurant-platform
npm ci
```

Copy each environment template and replace placeholders locally:

```bash
cp backend/.env.example backend/.env.local
cp admin-website/.env.example admin-website/.env.local
cp sales-website/.env.example sales-website/.env.local
```

Never commit `.env.local` files. Database credentials and administrator passwords belong only in secure local or deployment environment variables.

### Prepare development data

```bash
npm run db:seed
npm run admin:create-owner
```

The owner command reads `ADMIN_OWNER_EMAIL`, `ADMIN_OWNER_NAME`, and `ADMIN_OWNER_PASSWORD` from `backend/.env.local`. Use a unique password of at least 12 characters.

### Run

```bash
npm run dev
```

For development access from another device, set `NEXT_ALLOWED_DEV_ORIGINS` in both frontend `.env.local` files and add the required frontend origins to `FRONTEND_ORIGIN` in the backend environment.

## Quality commands

```bash
npm test
npm run lint
npm run build
npm run check
```

GitHub Actions runs the test, lint and production-build checks for pushes and pull requests.

## Repository model

This repository is the clean ForkSuite master product. Restaurant-specific branding, content, credentials and operational values should remain configuration—not hardcoded source changes. A production client should receive an isolated deployment and private data boundary.

## Security and licensing

Review [SECURITY.md](SECURITY.md) before deployment or vulnerability reporting. ForkSuite is currently proprietary software; copying, redistribution and commercial use are not permitted without written authorization. See [LICENSE](LICENSE).
