# MedLedger

MedLedger tracks pharmacy stock by batch, records each stock movement, and connects stores with suppliers. Expired batches are not sold. This is a college project.

Checkout is allowed for `STORE_OWNER`, `MANAGER`, and `STAFF`. `READ_ONLY` receives HTTP 403.

The client is live at [https://medledger-client.vercel.app](https://medledger-client.vercel.app). Sign-in currently shows a configuration screen because no public Express API URL exists yet.

The GitHub homepage `https://www.synapstore.me` is a parked domain lander. It is not a MedLedger deployment. `https://medledger.vercel.app` is an unrelated health-records site.

## Run locally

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

The client listens on [http://localhost:5173](http://localhost:5173). Local development may omit `VITE_API_URL`; the client then calls `http://localhost:3000`.

## Layout

```
backend/   Express API, Prisma schema, and tests
client/    React app
```

## Deploy the client on Vercel

Import this repository into Vercel. A fresh import of the repository root builds the Vite client.

Recommended project settings:

| Setting | Value |
| --- | --- |
| Framework Preset | Vite |
| Root Directory | `.` (repository root) |
| Install Command | `npm ci --prefix client` |
| Build Command | `npm run build --prefix client` |
| Output Directory | `client/dist` |
| Node.js Version | 22.x |

Equivalent settings if Root Directory is `client`:

| Setting | Value |
| --- | --- |
| Framework Preset | Vite |
| Root Directory | `client` |
| Install Command | `npm ci` |
| Build Command | `npm run build` |
| Output Directory | `dist` |

SPA routes are rewritten to `index.html` by the root `vercel.json` and by `client/vercel.json`.

### Client environment variables

Set these in the Vercel project. Do not commit secret values.

| Variable | Required | Purpose |
| --- | --- | --- |
| `VITE_API_URL` | Yes, in production | Express API origin, for example `https://api.example.com`. Do not append `/api/v1`. |
| `VITE_GOOGLE_CLIENT_ID` | No | Google OAuth web client ID. Leave empty to hide Google sign-in. |
| `VITE_CLOUDFLARE_SITE_KEY` | No | Turnstile site key. Leave empty to skip the captcha widget. |
| `VITE_NOTIFICATION_SERVICE_URL` | No | Notification service origin. Leave empty to disable live notifications. |
| `VITE_ENABLE_NOTIFICATIONS` | No | Set to `false` to disable notifications even when a URL is present. |
| `VITE_ASSISTANT_URL` | No | Assistant service origin. Leave empty to hide the assistant. |
| `VITE_FORECAST_URL` | No | Forecast service origin. Leave empty to disable forecasting. |
| `VITE_SUPPLIER_UPLOAD_URL` | No | Supplier upload service origin. Leave empty to disable file upload. |

If `VITE_API_URL` is missing from a production build, the client shows a configuration screen instead of a blank page. The current deployment at `https://medledger-client.vercel.app` is in that state. Set `VITE_API_URL` only after a public API origin exists, then rebuild the client.

`VITE_BASE_URL` is accepted as a fallback for `VITE_API_URL`.

## Host the API

The Express API is not safe to run as Vercel serverless functions. Prisma keeps a PostgreSQL pool, BullMQ keeps a Redis connection, and notification work runs in a separate worker process. Host the API on a persistent Node.js server.

A Neon PostgreSQL database named `medledger` is provisioned for that API host. The Prisma schema has been applied. Copy `DATABASE_URL` from the Neon console into the API host environment. Do not commit the connection string. The API still needs Redis and a public host before `VITE_API_URL` can be set.

On that host, set at least:

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `REDIS_URL` | Redis connection string |
| `JWT_SECRET` | Token signing secret |
| `DATA_KEY_B64` | Base64-encoded 32-byte data key |
| `FRONTEND_URL` | Deployed client origin, for CORS and email links |
| `FRONTEND_ORIGINS` | Optional comma-separated extra client origins |
| `BACKEND_URL` | Public API origin |

Also set SMTP, Google, PayU, Turnstile, and cron secrets when those features are used. See `backend/.env.example`. Set `FRONTEND_URL` to `https://medledger-client.vercel.app` and allow that origin in CORS.

If a Vercel project is pointed at `backend/`, the handler returns HTTP 503 and asks for a persistent API host.

## Test

From `backend/`, with a local database and `DATABASE_URL` set:

```bash
npm ci
npx prisma generate
npx prisma migrate deploy
npm test
```

From `client/`:

```bash
npm ci
npm run build
```

## License

[BSD-3-Clause](LICENSE)
