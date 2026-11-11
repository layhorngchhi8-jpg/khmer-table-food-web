# Khmer Table · Food Web

A Vue 3 + TypeScript frontend prototype for sharing Cambodian recipes. It uses Vite, strict TypeScript, ESLint, Vue Router, Pinia, and a local JSON mock API.

## Start locally

```sh
npm install
npm run dev
```

Build with `npm run build`; lint with `npm run lint`.

To preview the API error state, open `http://localhost:5173/?demoError=1`; use **Try again** to return to the normal mock data. A brief loading state appears while recipes load, and searching for a title that does not exist shows the empty state.

## M1 checklist

- [x] Main screen wireframes in [`docs/wireframes.md`](docs/wireframes.md)
- [x] Vue 3 + TypeScript app scaffolded with Vite and strict mode
- [x] ESLint configuration and lint script
- [x] Four routes: discover, recipe detail (`:id`), saved recipes, about
- [x] Client-side validated review form
- [x] Pinia store and service layer over local JSON seed data
- [x] Loading, empty, and error state designs in the UI
- [x] State placement explanation in [`docs/scope-and-model.md`](docs/scope-and-model.md)

## Scope decisions

Recipe category is modeled as a required `categoryId` linked to Category. Search matches titles only; ingredients and instructions are free text and not searchable. There is no user recipe creation, so review ownership is the ownership example. The UI translation toggle is kept to main screens and controls. AI image recognition, maps, and the random dish wheel are excluded from M1.

See [`docs/scope-and-model.md`](docs/scope-and-model.md) for the model, API contract, story 6, and state notes.
