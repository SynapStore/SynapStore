# Changelog

All notable changes to MedLedger are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added

- Vercel configuration for the React client, including SPA rewrites and a production configuration screen when `VITE_API_URL` is missing.
- Client production build in CI.

### Changed

- Client copy now describes batch stock, expiry, checkout rules, and supplier requests.
- The mobile viewport uses the device width.
- Production client builds no longer fall back to localhost or hardcoded third-party service URLs.

### Added

- Public open-source project files: contributing guide, security policy, code of conduct, and CI.
- Backend regression tests for checkout roles, expired batches, store isolation, and returns.

### Changed

- Project name in the README is MedLedger.
- Backend package description is "MedLedger pharmacy inventory and supplier API".
- Backend package license is BSD-3-Clause, matching the repository `LICENSE`.
- `backend/.env.example` uses a local PostgreSQL `DATABASE_URL` and leaves PayU, SMTP, and OAuth secrets unset.

### Security

- Checkout is limited to `STORE_OWNER`, `MANAGER`, and `STAFF`. `READ_ONLY` receives HTTP 403.
- Expired batches are not sold. Checkout uses first-expiry, first-out among non-expired stock.
