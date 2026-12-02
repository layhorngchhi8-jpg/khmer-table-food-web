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

The `x-user-id` header and `user-demo` seed account are a local demonstration identity, not authentication. Add real login and authorization before exposing this API to other users.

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
