# M3 security checklist

This checklist is based on the M3 items in the project guideline and records a source-level review. Live API checks were run against the migrated local PostgreSQL database with `backend/scripts/security-check.mjs` (31 checks, all passing).

## Source review

| Check | Result | Evidence or follow-up |
|---|---|---|
| Passwords are not stored as plain text | Pass | Registration and demo accounts use bcryptjs with work factor 12. |
| Password and form data are validated on the server | Pass | DTO validation is applied through the global Nest validation pipe. |
| Protected requests require a valid token | Pass (verified live) | JWT guard rejects missing or invalid bearer tokens. Confirm with the runtime check below. |
| A member cannot use admin-only actions | Pass (verified live) | Recipe image updates require the ADMIN role and the admin route is hidden for members. |
| A user cannot act as another review owner | Pass (verified live) | Review owner comes from the verified token, not the request body; members can delete only their own reviews. |
| Database requests avoid SQL injection | Pass | Queries use Prisma's parameterized client methods; there are no raw SQL queries in the API service. |
| User-entered text is not inserted as HTML | Pass by source inspection | Vue templates render text normally. Keep user content out of `v-html`. |
| Secrets stay out of Git | Pass by configuration | `.env` and `.env.*` are ignored; `.env.example` contains placeholders only. |
| CORS is limited to the web client origin | Pass (verified live) | Nest uses the configured `WEB_ORIGIN`, defaulting to the local Vite origin. |

## Findings to list

1. **Browser token exposure:** the access token is in `sessionStorage`. It clears with the tab session, but JavaScript can read it if an XSS bug occurs. Vue's normal text rendering reduces risk; this does not make the token XSS-proof.
2. **No sign-in rate limit:** repeated password attempts are not throttled. Add rate limiting before any public deployment.
3. **Logout is client-side token removal:** a copied token remains valid until its one-hour expiry. The browser clears its copy on logout; the API does not keep a revocation list.
4. **Demo credentials are public in coursework files:** use them only on the local seeded database; do not reuse them for personal accounts or publish a live app with them.

## Runtime checks (done)

Run with the API listening: `node backend/scripts/security-check.mjs`. Verified: 401 without or with a bad token; invalid credentials 401; invalid input 400; duplicate email 409; registration cannot set a role or userId (rejected 400); member cannot PATCH recipe image (403); admin can; deleting another member's review 403, own review OK, admin moderation OK; SQL-injection style search is harmless; CORS allows only the configured web origin.

## Fixed during this review

- **API failed to start:** `JwtAuthGuard` (used in `AppController`) could not resolve `JwtService`. `AuthModule` now exports `JwtModule`.

## Image upload (added after review)

Upload endpoint `POST /recipes/:id/image/upload` is ADMIN-only (JWT + roles guard), accepts only JPEG/PNG/WebP/GIF by MIME type, limits size to 5 MB, and stores files under random UUID names so client file names are never used as paths.

## Admin recipe CRUD (added after review)

Live-tested: `POST/PATCH/DELETE /recipes` return 401 without a token, 403 for a member, 400 for invalid input or unknown category, and succeed for admin (201 / 200 / 204; deleted recipe then returns 404). Frontend admin routes are guarded, but the API role guard is the real enforcement.
