# Be My Pizza account setup

Email/password registration, email verification, sign-in, password recovery, user session, profile/address update and logout are implemented using Supabase JS. Until an approved separate account environment is configured, registration remains disabled (guest shopping remains available). The previous local demo profile is not exposed.

Production prerequisites:
- Dedicated Supabase instance with approved data residency; do not use StudGroup projects. Russian-customer personal data requires review of 152-FZ art.18(5) and current localization rules. Hosted foreign Supabase must not collect live Russian customer personal data without a compliant architecture and legal approval.
- Apply supabase/schema/customer_profiles.sql once, then verify table grants, RLS and cross-user isolation using two synthetic accounts and no service-role key in the browser.
- Enable email/password Auth, email confirmation, configure SMTP, signup/rate limits, site URL and redirect allowlist for the actual site. Check PKCE confirmation and recovery links in same browser; native deep-link return is separate work.
- Supply only the HTTPS URL and publishable client key at build time (see apps/customer/.env.example). Set VITE_ACCOUNT_ENABLED=true only after approved policy/terms, schema and email delivery are validated. Production publishing must remain gated.
- Orders remain local and unsubmitted. No payment or POS connector. Validate real signup, recovery and logout on an isolated staging build before activation.
- Package version pinned; generate and commit npm lockfile before release (the original repository had no lockfile).

## Staging
A dedicated Be My Pizza Staging project exists in eu-central-1 (ref tdupozootoatlljegkud). The profile schema has been applied. Do not send real customer personal data there. Public release needs a compliant account environment, verified SMTP, legal documents and a configured redirect allowlist.

Local staging: `npm install` and `npm run dev:staging` from repository root. Open http://localhost:5173/auth (if the port is occupied, use the displayed port). This connects the real staging service using its publishable key. Use only a controlled testing mailbox and synthetic names/addresses. Do not publish this build. The staging project is blocked by the application in normal production builds. Set Supabase Auth Site URL and Redirect URLs to the actual local staging URL (e.g. http://localhost:5173/?account=1) and configure test email delivery in the dashboard. Default Supabase mail delivery may be restricted to organization members. The MCP integration does not expose Auth SMTP/redirect settings. CI creates a separate account-staging-review artifact; no live deployment.

Database verification: RLS enabled, anon SELECT denied, authenticated role has SELECT/UPDATE subject to policies. A rollback-only SQL transaction on the staging database inserted two synthetic users/profiles and verified own reads/updates, cross-user denial, and cross-user insert rejection; after rollback both tables contained zero rows. This tests Postgres policies, not email confirmation or real HTTP login.

Public GitHub Pages release explicitly disables accounts. The external staging API currently returned HTTP 402 in CI; the cause remains unverified. Keep this failure visible in the separate Account staging integration workflow; do not make a payment or enable customer signup to bypass it. Guest frontend deployment is independent of staging availability.
