# MedLedger

MedLedger tracks pharmacy stock by batch, records each stock movement, and connects stores with suppliers. Expired batches are not sold. This is a college project.

Checkout is allowed for `STORE_OWNER`, `MANAGER`, and `STAFF`. `READ_ONLY` receives HTTP 403.

## Run

Needs Node.js 20.19 or newer, PostgreSQL, and Redis. Use a local database and synthetic data only.

```bash
git clone https://github.com/synapstore/medledger.git
cd medledger/backend
cp .env.example .env
npm ci
npx prisma generate
npx prisma migrate deploy
npm run dev
```

Set `DATABASE_URL` in `backend/.env` to a local database. The API listens on [http://localhost:3000](http://localhost:3000).

In another terminal:

```bash
cd client
cp .env.example .env
npm ci
npm run dev
```

The client listens on [http://localhost:5173](http://localhost:5173).

## Layout

```
backend/   Express API, Prisma schema, and tests
client/    React app
```

## Test

From `backend/`, with a local database and `DATABASE_URL` set:

```bash
npm ci
npx prisma generate
npx prisma migrate deploy
npm test
```

## License

[BSD-3-Clause](LICENSE)
