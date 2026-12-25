# MedLedger

This is a college project: pharmacy inventory and supplier management.

**Pharmacy inventory and supplier management, so nothing expires on the shelf and nothing runs out.**

![License](https://img.shields.io/badge/license-BSD--3--Clause-blue.svg)
![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)

## The problem

Many pharmacies track stock on paper or in spreadsheets. Medicines expire unnoticed, popular items run out, there is no record of why stock changed, and reordering from suppliers happens over the phone.

## What MedLedger does

- **Tracks stock by batch.** Expiry is tracked per batch and the oldest stock goes out first (FEFO). Every movement (sale, receipt, return, damage) has a reason.
- **Connects stores and suppliers.** Suppliers register, request to connect to a store, and respond to reorders. Store owners accept or reject.
- **Tells you what needs attention.** Low-stock and expiry alerts, plus supplier requests, arrive by email and in-app.
- **Controls who can do what.** Roles for admin, store owner, supplier, manager, staff and read-only, enforced on the API and in the UI.

## Checkout rules

- `STORE_OWNER`, `MANAGER`, and `STAFF` may check out.
- `READ_ONLY` receives HTTP 403 on checkout.
- Expired batches are not sold.

## How it is built

- **Client:** React 18, TypeScript, Vite, Tailwind CSS, Recoil
- **Backend:** Node.js, Express, TypeScript, PostgreSQL, Prisma, BullMQ and Redis for queues and notifications

## Run locally

Needs Node.js 20.19+ (or 22.12+ / 24+), PostgreSQL, and Redis. Prisma 7 does not install on Node 18.

```bash
git clone https://github.com/synapstore/medledger.git
cd medledger
```

**Backend**

```bash
cd backend
cp .env.example .env   # set DATABASE_URL to a local PostgreSQL database
# DATABASE_URL=postgresql://medledger:medledger@127.0.0.1:5432/medledger
npm ci
npx prisma generate
npx prisma migrate deploy
npm run build
npm run dev            # http://localhost:3000
```

Use synthetic data only. Do not point a local checkout at production PayU, SMTP, OAuth, or hosted databases.

**Client**

```bash
cd client
cp .env.example .env   # set VITE_API_URL if needed
npm ci
npm run dev            # http://localhost:5173
```

## Tests

From `backend/`, with a local disposable PostgreSQL database and `DATABASE_URL` set:

```bash
npm ci
npx prisma generate
npx prisma migrate deploy
npm run build
npm test
```

The regression suite uses fictional stores and medicines. It does not call PayU, live SMTP, OAuth, or production hosts. The backend also has a manual WAF script: `npm run test:waf`.

See [CONTRIBUTING.md](CONTRIBUTING.md), [SECURITY.md](SECURITY.md), and [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).

## License

BSD-3-Clause
