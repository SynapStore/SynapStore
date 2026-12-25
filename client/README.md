# MedLedger client

React and Vite client for the MedLedger API.

## Local run

```bash
cp .env.example .env
npm ci
npm run dev
```

Set `VITE_API_URL` to the Express origin, for example `http://localhost:3000`.

## Vercel

The deployed client is [https://medledger-client.vercel.app](https://medledger-client.vercel.app). Use the repository README for the exact Vercel project settings and environment variables. Production builds must set `VITE_API_URL` once a public API origin exists. If it is missing, the app shows a configuration screen.
