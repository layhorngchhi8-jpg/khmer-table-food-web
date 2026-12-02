# Khmer Table API

NestJS REST API for the Food-Web M2 backend. PostgreSQL stores categories, recipes, users, reviews, and saved recipes through Prisma.

## Local setup

Create `backend/.env` from `.env.example`, then run from this directory:

```cmd
copy .env.example .env
npm install
docker compose up -d
npm run db:migrate -- --name init
npm run db:seed
npm run start:dev
```

The seed imports the starter content from `../data/db.json` and resets the local development tables first. Run the seed only against this development database. Prisma migration files belong in `prisma/migrations` and should be committed. The database container maps to host port 5433 to avoid conflicting with the Week 7 lab's port 5432.

The API listens on `http://localhost:3000`; the Vue development server is allowed from `http://localhost:5173`.

If the Nest app starts but an API route returns `500`, check that the PostgreSQL container is running on port `5433`, then apply the migration and seed the development database. The API can start before it has made a successful database query, so a successful startup message alone does not confirm the database is ready.

## Routes

| Method and path | Result |
|---|---|
| `GET /categories` | Bilingual category list |
| `GET /recipes?categoryId=noodles&search=banh` | Recipe list, with optional category and title filters |
| `GET /recipes/:id` | Recipe detail; 404 when missing |
| `GET /recipes/:recipeId/reviews` | Reviews for a recipe; 404 when the recipe is missing |
| `POST /recipes/:recipeId/reviews` | Create a review; body is `{ "userId", "rating", "comment" }`; returns 201 |
| `DELETE /reviews/:id?userId=user-demo` | Delete the review only for its owner; returns `true` |
| `GET /users/me/favorites` | Return saved recipe IDs |
| `PUT /users/me/favorites` | Replace saved IDs; body is `{ "recipeIds": ["fish-amok"] }` |

Validation errors return 400, missing records return 404, and deleting another user's review returns 403. The frontend sends `x-user-id: user-demo` for saved recipes. This is a development identity only; authentication and authorization must replace it before deployment.

## Build

```cmd
npm run build
```
