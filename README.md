# SynapStore

![License](https://img.shields.io/badge/license-BSD--3--Clause-blue.svg)
![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)

Pharmacy inventory and supplier platform for store owners and suppliers.

**Live:** [https://www.synapstore.me/](https://www.synapstore.me/)

## Run locally

Needs Node.js 18+, PostgreSQL, and Redis.

```bash
git clone https://github.com/SynapStore/medledger.git
cd Synapstore
```

**Backend**

```bash
cd backend
cp .env.example .env   # set DATABASE_URL, Redis, SMTP, JWT
npm install
npm run dev            # http://localhost:3000
```

**Client**

```bash
cd client
cp .env.example .env   # set VITE_API_URL if needed
npm install
npm run dev            # http://localhost:5173
```

## Stack

- **Client:** React 18, TypeScript, Vite, Tailwind CSS, Recoil
- **Backend:** Node.js, Express, TypeScript, PostgreSQL, Prisma, BullMQ/Redis

## Tests

No automated test suite is checked in. Backend has a manual WAF script: `npm run test:waf` in `backend/`.

## License

[BSD 3-Clause](LICENSE). Copyright (c) 2025, SreeCharan Desu.

SreeCharan Desu built the backend and notifications service.
