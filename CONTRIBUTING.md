# Contributing to MedLedger

Thanks for helping improve MedLedger, the pharmacy inventory and supplier platform.

## Code of conduct

This project follows the [Contributor Covenant](CODE_OF_CONDUCT.md). By participating, you agree to uphold it.

## License

Contributions are accepted under the [BSD-3-Clause](LICENSE) license. Do not add a second license file.

## Development setup

Use Node.js 20.19+ (or 22.12+ / 24+), a local PostgreSQL database, and Redis for queues. Prisma 7 does not install on Node 18.

```bash
git clone https://github.com/synapstore/medledger.git
cd medledger/backend
cp .env.example .env
```

Set `DATABASE_URL` in `.env` to your local PostgreSQL instance, for example:

```bash
DATABASE_URL=postgresql://medledger:medledger@127.0.0.1:5432/medledger
```

Then install, migrate, and run the API:

```bash
npm ci
npx prisma generate
npx prisma migrate deploy
npm run build
npm run dev
```

The client is in `client/`. Copy `client/.env.example` to `client/.env`, then run `npm ci` and `npm run dev`.

Do not put production PayU, SMTP, OAuth, or hosted database credentials in `.env` or in pull requests. Local tests stub mail (`MAIL_STUB=1`) and use synthetic stores and medicines only.

## Checkout rules

These API rules are part of the product and must stay covered by tests:

- `STORE_OWNER`, `MANAGER`, and `STAFF` may check out.
- `READ_ONLY` receives HTTP 403 on checkout.
- Expired batches are not sold.

## Tests

From `backend/`, with a local disposable PostgreSQL database and `DATABASE_URL` set:

```bash
npm ci
npx prisma generate
npx prisma migrate deploy
npm run build
npm test
```

Tests must not call PayU, live SMTP, OAuth, or production hosts.

## Pull requests

1. Branch from the latest `main` (or from an open fix branch when your work depends on it).
2. Keep changes focused and include tests for behavior changes.
3. Run the backend build and tests before opening the pull request.
4. Describe the change, how you tested it, and any remaining limits.

Report security issues through [SECURITY.md](SECURITY.md) instead of a public issue.
