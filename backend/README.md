# Khmer Table API

NestJS REST API for the Khmer Table integrated application. PostgreSQL stores categories, recipes, accounts, reviews, and saved recipes through Prisma.

## Local setup

Create `backend/.env` from `.env.example`, then run from this directory:

```cmd
copy .env.example .env
npm install
docker compose up -d
npm run db:migrate -- --name init
npm run db:seed
npm run db:ensure-admin
npm run start:dev
```

The seed imports the starter content from `../data/db.json` and resets the local development tables first. Run the seed only against this development database. It creates the demo member account `lina@khmer-table.local` with password `LinaDemo123!` and an admin account `admin@khmer-table.local` with password `AdminDemo123!`. Both credentials are for local coursework only. On a database that already has the recipes and you do not want to reset, run the migration and `npm run db:ensure-admin` instead; this creates only the local admin. New members can register from the website. Prisma migration files belong in `prisma/migrations` and should be committed. The database container maps to host port 5433 to avoid conflicting with the Week 7 lab's port 5432.

The API listens on `http://localhost:3000`; the Vue development server is allowed from `http://localhost:5173`. `JWT_SECRET` must be set in `backend/.env` and must be at least 32 characters. Keep `.env` out of Git.

When the API is running, browse the interactive endpoint guide at `http://localhost:3000/api/docs` or fetch the OpenAPI JSON at `http://localhost:3000/api/docs-json`. Protected routes use the **Authorize** button with `Bearer <access token>`.

## M4 checks

Run these from `backend/`:

```cmd
npm run test:unit
npm run test:e2e
npm run test
npm run build
```

The HTTP tests use a small in-memory Prisma substitute and do not require PostgreSQL or Docker. They cover public recipe reads, account registration and login, authenticated saved recipes and reviews, review ownership, and the generated API documentation. The selected stretch feature is admin recipe photo upload (JPG, PNG, WebP, or GIF, up to 5 MB).

If the Nest app starts but an API route returns `500`, check that the PostgreSQL container is running on port `5433`, then apply the migration and seed the development database. The API can start before it has made a successful database query, so a successful startup message alone does not confirm the database is ready.

## Routes

| Method and path | Result |
|---|---|
| `GET /categories` | Bilingual category list |
| `GET /recipes?categoryId=noodles&search=banh` | Recipe list, with optional category and title filters |
| `GET /recipes/:id` | Recipe detail; 404 when missing |
| `PATCH /recipes/:id/image` | Admin only; body is `{ "image": "https://..." }`; returns the updated recipe |
| `GET /recipes/:recipeId/reviews` | Reviews for a recipe; 404 when the recipe is missing |
| `POST /auth/register` | Create a member account; body is `{ "displayName", "email", "password" }`; returns a JWT session |
| `POST /auth/login` | Verify account credentials and return a JWT session |
| `GET /auth/me` | Return the signed-in user's profile; requires `Authorization: Bearer <token>` |
| `POST /auth/logout` | Confirm sign-out; client discards the session token |
| `POST /recipes/:recipeId/reviews` | Signed-in user creates a review; body is `{ "rating", "comment" }`; owner is read from the JWT |
| `DELETE /reviews/:id` | Signed-in owner or admin deletes a review |
| `GET /users/me/favorites` | Return the signed-in user's saved recipe IDs |
| `PUT /users/me/favorites` | Replace the signed-in user's saved IDs; body is `{ "recipeIds": ["fish-amok"] }` |

Validation errors return 400, unauthenticated requests return 401, role or ownership failures return 403, and missing records return 404. The API never trusts a user ID supplied by the browser for reviews or favourites. Access tokens last one hour. Logout removes the token from the browser's `sessionStorage`; it does not revoke a stolen token before expiry.

## M3 security notes

- Passwords are hashed with bcryptjs (work factor 12); plain-text passwords are never stored.
- Prisma parameterizes database operations; request DTOs are checked by the global validation pipe.
- Vue escapes recipe and review text by default. Do not add `v-html` for user-entered content.
- CORS allows the configured local web origin only.
- The access token lives in `sessionStorage`: it is cleared when the tab session ends, but JavaScript running through an XSS bug could still read it. This is a known limitation of the coursework bearer-token design.
- The app does not currently limit repeated sign-in attempts. Record this as an open security finding for the class checklist; add rate limiting before any public deployment.

## Build

```cmd
npm run build
```
