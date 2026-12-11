# Milestones

## M3 Integrated app

**Explain: Where is the token stored in the browser, and what attack does that choice protect against or expose?**

The JWT access token is stored in `sessionStorage` (key `khmer-table-access-token`) and sent as an `Authorization: Bearer` header by `src/services/api.ts`.

- **Protects against:** CSRF. The browser never attaches it automatically to cross-site requests, unlike a cookie. It is also cleared when the tab closes and is not shared across tabs.
- **Exposes to:** XSS. Any injected script on our origin can read `sessionStorage` and steal the token. Mitigations: Vue escapes text by default, no `v-html` is used, and tokens expire after 1 hour.
- **Alternative:** an `HttpOnly` + `SameSite` cookie would hide the token from JavaScript but needs CSRF protection. For this coursework app I accepted the XSS trade-off and listed it in [docs/security-checklist.md](docs/security-checklist.md).

Evidence: [docs/security-checklist.md](docs/security-checklist.md) (live results from `backend/scripts/security-check.mjs`), demo plan in [docs/m3-demo.md](docs/m3-demo.md).
