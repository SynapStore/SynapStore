# Security Policy

## Supported versions

Security fixes are applied to the default branch of this repository.

## Reporting a vulnerability

Please do not open a public GitHub issue for a security report.

Use GitHub's private vulnerability reporting for this repository:

https://github.com/synapstore/medledger/security/advisories/new

Include:

- A description of the issue and the affected component
- Steps to reproduce with synthetic data only
- The impact you observed
- Any suggested fix, if you have one

Do not include production credentials, live PayU or SMTP secrets, OAuth client secrets, or real patient or pharmacy data.

## Scope notes

Checkout is limited to `STORE_OWNER`, `MANAGER`, and `STAFF`. `READ_ONLY` must receive HTTP 403. Expired batches must not be sold.

Local development and CI should use a disposable PostgreSQL database. Do not point tests at production hosts.
