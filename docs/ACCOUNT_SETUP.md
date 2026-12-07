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
