# Khmer Table · M1 scope and model

## Product scope

Khmer Table is a small recipe sharing and review website for Cambodian food. M1 demonstrates browsing, filtering by category, searching recipe titles, recipe details, saving favourites, and writing a review. The local twist is Khmer dish names, Khmer/English recipe content, and Cambodian dishes.

Explicitly outside this course MVP: AI/image recognition, maps, random dish wheel, user-created recipes, accounts/authentication, and a production backend. The visible `L` profile is a prototype cue; the demo review identity is fixed as `Lina (you)`.

## Model additions and limits

- `Recipe.categoryId` is required and refers to one `Category.id`; categories currently are noodles, soups/curries, rice dishes, and street snacks.
- Search matches the recipe title in the selected language and English fallback. It does **not** inspect ingredients or instructions: both are intentionally readable free text for this milestone and are not ingredient-searchable.
- Recipe records include English and Khmer versions for title, description, ingredients, and instructions. To contain localization effort, only main screens, navigation, filters, recipe detail, and review form controls have a language toggle. Category seeds and recipe content are bilingual. Review comments are shown as entered.
- There is no recipe ownership or recipe creation flow. Reviews carry a `userId`; favourites are associated with the local demo user by browser storage. Story 6 is the demonstrable ownership story: a user can add a review and only remove their own review once the delete affordance is implemented. M1 currently demonstrates creation and an explicit demo identity; delete authorization belongs to the later authenticated API, as no real users exist in the mock.

## Mock API contract

| Operation | Input | Output | M1 behavior |
|---|---|---|---|
| `GET /recipes` | optional category/title query in client | `Recipe[]` | `api.getRecipes()` reads local seed |
| `GET /recipes/:id` | recipe ID | `Recipe` or not found | client finds a route-param recipe |
| `GET /categories` | — | `Category[]` | `api.getCategories()` |
| `GET /recipes/:id/reviews` | recipe ID | `Review[]` | `api.getReviews(id)` |
| `POST /recipes/:id/reviews` | `{ userId, rating, comment }` | `Review` | local mock appends review |
| `GET/PUT /users/me/favorites` | recipe ID(s) | saved IDs | M1 stores IDs in localStorage |

Representative model:

```ts
Recipe { id, title: { en, km }, description: { en, km }, categoryId,
         ingredients: { en, km }, instructions: { en, km }, prepMinutes,
         cookMinutes, servings, image, author }
Category { id, label: { en, km } }
Review { id, recipeId, userId, userName, rating, comment }
```

The service functions are the mock API boundary; Vue components and the Pinia store do not read the seed file directly.

## Story 6 ownership demonstration

**As a signed-in diner, I want to manage my own review so I can remove what I wrote.** Demonstration: post a review as the local demo identity, observe the new review at the top of the detail page, then delete it using its owner-only control. The mock has no authentication or other-user session, so it cannot demonstrate a true authorization denial yet. For M1, ownership is represented by the review's `userId`; the mock delete operation checks that the review belongs to the supplied demo user. A backend must enforce `review.userId === authenticatedUser.id` on the server. Favourites are per-browser demo state, not shared recipe ownership.

## State placement

Pinia holds data shared across routes or components: recipes/categories/reviews, language, search/category filters, loading/error state, and favourite IDs. This keeps the header, list, and detail views in sync and makes saved recipes available on another route. Component-local state holds the review form's draft text, selected rating, validation message, and submit confirmation because those are transient and only matter while that form is open. Route `id` belongs to the URL, not the store; derived filtered and saved lists are computed.

## M2 backend

The M2 API moves the M1 service boundary from an in-memory mock to PostgreSQL through Prisma. Category-to-recipe, recipe-to-review, and user-to-review are one-to-many relationships; User and Recipe are many-to-many through Favorite. The database design is documented in [`erd.md`](erd.md) and implemented in `backend/prisma/schema.prisma`.

The API keeps the M1 recipe, category, review, and favorites routes. M3 replaces the earlier `user-demo` request identity with registered accounts and a verified JWT. The user's ID is taken from the token for review ownership and favourites; the browser cannot choose another ID in the request body.
