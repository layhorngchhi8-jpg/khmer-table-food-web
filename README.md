# Khmer Table Food Web

Khmer Table is a Vue 3 + TypeScript recipe-sharing app with a NestJS and Prisma API backed by PostgreSQL. The API persists recipes, categories, reviews, and saved recipes; the UI keeps its current bilingual screens and routes.

## Start the database and API

From a terminal, enter `backend` and create the local environment file:

```sh
cd backend
copy .env.example .env
npm install
docker compose up -d
npm run db:migrate -- --name init
npm run db:seed
npm run start:dev
```

The seed imports the bilingual recipes and categories from `data/db.json`, plus the sample reviews. It resets the development tables each time it runs. Keep the API terminal open; it listens on port 3000. Its database uses host port 5433 so it can run alongside the Week 7 lab database on port 5432.

## Start the web app

In a second terminal, from the project root:

```sh
npm install
npm run dev
```

The Vite app runs on port 5173 and calls the API at `http://localhost:3000`. Build the frontend with `npm run build`; lint it with `npm run lint`. Build the API from `backend` with `npm run build`.

## Data model and API

The ERD is in [`docs/erd.md`](docs/erd.md). `backend/prisma/schema.prisma` defines Category, Recipe, User, Review, and Favorite. The API keeps the app's existing recipe, category, review, and saved-recipe routes. API setup and request examples are in [`backend/README.md`](backend/README.md).

M3 adds registered accounts, bcrypt password hashes, and JWT authentication. `sessionStorage` is the course demo token store; it is still readable by JavaScript if an XSS bug is introduced. Do not expose the class demo credentials publicly.

## M1 checklist

- [x] Main screen wireframes in [`docs/wireframes.md`](docs/wireframes.md)
- [x] Vue 3 + TypeScript app scaffolded with Vite and strict mode
- [x] ESLint configuration and lint script
- [x] Four routes: discover, recipe detail (`:id`), saved recipes, about
- [x] Client-side validated review form
- [x] Pinia store and service layer over local JSON seed data
- [x] Loading, empty, and error state designs in the UI
- [x] State placement explanation in [`docs/scope-and-model.md`](docs/scope-and-model.md)

## M2 checklist

- [x] Prisma schema and ERD with related Category, Recipe, Review, User, and Favorite entities
- [x] PostgreSQL migration and seed workflow
- [x] Recipe, category, review, and favorites API backed by Prisma
- [x] Frontend service now calls the API instead of its in-memory mock
- [x] Frontend and backend builds pass; Prisma schema validates
- [x] Start PostgreSQL, apply the migration, seed it, and confirm the API returns data

## Scope decisions

Recipe category is modeled as a required `categoryId` linked to Category. Search matches titles only; ingredients and instructions are free text and not searchable. There is no user recipe creation, so review ownership is the ownership example. The UI translation toggle is kept to main screens and controls. AI image recognition, maps, and the random dish wheel are excluded from M1.

See [`docs/scope-and-model.md`](docs/scope-and-model.md) for the model, API contract, story 6, and state notes.

## M3 working scope

M3 is the week 9 Integrated App milestone: real API use, account registration/login/logout with hashed passwords, API authentication/role/ownership guards, Vue route guards, a security checklist, and a three-minute demo. Track implementation status and flows in [`docs/m3-flowcharts.md`](docs/m3-flowcharts.md). Dark mode is optional; it is not listed as a required M3 or M4 feature.

## M3 checklist

- [x] Registration, login, logout with bcrypt-hashed passwords and JWT
- [x] API guards: authentication, ADMIN role, review ownership
- [x] Vue route guards (saved recipes require sign-in; login/register for guests only)
- [x] Admin recipe photo update by image URL or file upload from computer (JPG/PNG/WebP/GIF, max 5 MB, stored in `backend/uploads`)
- [x] Security checklist in [`docs/security-checklist.md`](docs/security-checklist.md) and token-storage explanation in [`MILESTONES.md`](MILESTONES.md)
- [x] Three-minute demo plan in [`docs/m3-demo.md`](docs/m3-demo.md)

### M3 admin recipe management (from the proposal's story 4)

Admins can create, edit and delete recipes: `POST /recipes`, `PATCH /recipes/:id`, `DELETE /recipes/:id` (ADMIN only; 401 without a token, 403 for members, 400 for invalid input or an unknown category). In the UI, sign in as admin, open a recipe and use **Edit recipe**, **New recipe** or **Delete recipe**. Routes `/admin/recipes/new` and `/admin/recipes/:id/edit` are guarded for admins. Recipes belong to one required Category (teacher feedback #1). Search and pagination remain a later milestone.

### Province map (proposal story 7)

A `Province` table (25 provinces, with coordinates) is added by migration `20261211100000_provinces`; each recipe has an optional `provinceId`. `GET /provinces` returns names, coordinates and recipe counts, and `GET /recipes?provinceId=` filters recipes. The **Map** page (`/map`) shows a schematic, keyboard-accessible clickable map; picking a province lists its recipes. Admins can set a recipe's province in the recipe form. Apply with `npm run db:migrate` in `backend` (or `npx prisma migrate deploy`); `db:seed` also assigns the sample recipes to provinces. The map is schematic, not a survey-accurate outline.

### Province recipes

The 25 provinces each have their signature dishes (78 bilingual recipes in `backend/prisma/data/recipes-*.json`, based on the project's province food list). Load them with `npm run db:import-recipes` in `backend` — it is idempotent and keeps your existing data. Run it again after `npm run db:seed` (which resets the tables). Imported recipes use a placeholder photo; replace them from the admin recipe page (URL or upload).
