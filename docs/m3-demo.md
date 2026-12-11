# M3 three-minute demo guide

Use the seeded local database and keep the API and Vite terminals running. The seeded accounts are for coursework demonstrations only.

| Time | Show |
|---|---|
| 0:00–0:25 | Open Discover and show that recipe data comes from the real API. Search by dish title, choose a category, and open a recipe detail route. |
| 0:25–1:05 | Sign in as the member account. Save the recipe, open Saved Recipes, then return to the detail page and post a valid review. |
| 1:05–1:30 | Show the review owner control and delete the review you just wrote. Sign out. |
| 1:30–2:10 | Sign in as the admin account. Open a recipe and change its photo using a direct image URL or **Upload from computer**. Explain that the API protects this action by role. |
| 2:10–2:40 | Sign out, then show that a member cannot see the admin photo editor and cannot access Saved Recipes without signing in. |
| 2:40–3:00 | Trace one action: page → Pinia/service → bearer token → Nest guard → Prisma/PostgreSQL → JSON response. Explain the token is in `sessionStorage`, which JavaScript can read if an XSS bug appears. |

Before presenting, rehearse the account sign-in and image URL so the demo stays within three minutes. Do not show the demo passwords outside the local coursework environment.

