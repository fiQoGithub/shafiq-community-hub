# Community Hub security policy

Report suspected security issues privately to the site operator using the existing contact channel; do not post customer data, credentials, exploit details or confidential records in public issues. Never commit customer records, credentials, tokens or private documents to this public repository.

Release controls: reviewed pull requests, passing security and regression checks, explicit approval, verified deployment, and rollback to a known-good revision. Account owners must enable strong authentication, review access and maintain secure backups. Native GitHub secret scanning and push protection must be verified separately.

Current static baseline: local scripts only, restrictive meta Content Security Policy, pinned explicit workflow actions and read-only workflow permissions. Meta CSP cannot enforce frame-ancestors or replace server security headers; inline CSS remains permitted for existing layouts. Browser tests and selected secret patterns are limited safeguards, not certification or a penetration test. Future external scripts and customer-data systems require separate approval. No analytics activation in this release.
