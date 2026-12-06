# Client web integration — 2026-12-06

Scope: frontend demonstration with synthetic orders. No live YumaPOS, backend, SMS, payment, courier tracking, or external support. Production publishing is not approved by this document.

- Host now selects DesktopLayout on web at >=1024 CSS px. Mobile/tablet and native keep AppShell.
- Shared cart, favorites and order stores; desktop preview remains a development-only reference.
- Mobile cart CTA appears only for populated carts, above bottom navigation, with local quote.
- Cart editing replaces the existing line (merges identical configuration, capped at 99).
- Checkout draft remains in session memory during navigation and layout switches. Contact fields are optional for demo and are not persisted in the order.
- Support has no unverified phone or email links. Information pages use truthful demo content; legal texts remain pending.

QA gates: root catalog validation, typecheck, Vite build, existing mobile smoke plus integrated desktop browser smoke. Browser artifacts must be inspected manually. Earlier standalone desktop QA reports and protected-baseline hashes are historical, not acceptance evidence after integration. Do not merge until new CI and owner visual review pass.

External dependencies deferred: official catalogue/terms, address rules, real account sessions, order APIs, payment, loyalty, support and native store release.
