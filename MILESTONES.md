# Milestones

## M3 Integrated app

**Explain: Where is the token stored in the browser, and what attack does that choice protect against or expose?**

The JWT access token is stored in `sessionStorage` (key `khmer-table-access-token`) and sent as an `Authorization: Bearer` header by `src/services/api.ts`.

- **Protects against:** CSRF. The browser never attaches it automatically to cross-site requests, unlike a cookie. It is also cleared when the tab closes and is not shared across tabs.
- **Exposes to:** XSS. Any injected script on our origin can read `sessionStorage` and steal the token. Mitigations: Vue escapes text by default, no `v-html` is used, and tokens expire after 1 hour.
- **Alternative:** an `HttpOnly` + `SameSite` cookie would hide the token from JavaScript but needs CSRF protection. For this coursework app I accepted the XSS trade-off and listed it in [docs/security-checklist.md](docs/security-checklist.md).

Evidence: [docs/security-checklist.md](docs/security-checklist.md) (live results from `backend/scripts/security-check.mjs`), demo plan in [docs/m3-demo.md](docs/m3-demo.md).

## M4 Feature complete

### MVP stories implemented

- Browse recipes and categories; filter by category, province, and English/Khmer title.
- Open a recipe, read its bilingual ingredients and instructions, and view reviews.
- Register and sign in; the server hashes passwords and issues a short-lived bearer token.
- Signed-in members can save recipes, post reviews, and delete their own reviews. Admins can manage recipes and delete reviews when needed.
- Admins can create and edit recipes, including changing a photo by URL or uploading an image file.

### Stretch feature

**Recipe photo file upload** is the selected stretch feature. Admins can upload JPG, PNG, WebP, or GIF files up to 5 MB from the recipe editor. The API saves the image and updates that recipe’s image URL.

### Checks and API documentation

From `backend/`, run `npm run test` for unit and HTTP end-to-end checks, or run `npm run test:unit` and `npm run test:e2e` separately. The tests use an in-memory Prisma substitute, so PostgreSQL and Docker do not need to be running. Run `npm run build` to check the production TypeScript build.

With the API running, Swagger UI is at `http://localhost:3000/api/docs`; its OpenAPI JSON is at `http://localhost:3000/api/docs-json`. Use the **Authorize** button to try bearer-protected routes with a session access token.

### Example test explanation

The review ownership test creates a review as one signed-in member and confirms another member cannot delete it. It catches a server bug where the delete endpoint trusts a user ID supplied in a request or forgets to compare the review owner with the signed-in account. The expected response is `403 Forbidden`, and the review must remain stored.
