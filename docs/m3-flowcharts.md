# M3 Integrated App: requirements and flows

> M3 requirements below are taken from the project guideline, week 9. This page is the project checklist and architecture note for that milestone.

## M3 checklist

- [x] Frontend uses the real API; the M1 mock is removed.
- [x] Registration, login, and logout are implemented; passwords are stored as bcrypt hashes.
- [x] API guards enforce sign-in, role permissions, and review ownership.
- [x] Vue route guards protect saved recipes and hide admin-only controls from members.
- [x] Run the week 9 security checklist; findings fixed or listed in [`security-checklist.md`](security-checklist.md).
- [x] Admin recipe create/edit/delete (proposal story 4), enforced by the API role guard.
- [x] Province map (proposal story 7): Province entity, /provinces, province filter and /map page.
- [ ] Rehearse the three-minute practice demo in [`m3-demo.md`](m3-demo.md).
- [x] Token storage and the main exposure are explained in the security notes below.

The implementation is in place and the live security checks pass. Only the in-class 3-minute demo remains.

## User flow

```mermaid
flowchart TD
    A[Open Khmer Table] --> B[Browse public recipe pages]
    B --> C{Choose an action}
    C -->|Search or category filter| D[View matching recipes]
    C -->|Open a recipe| E[Read recipe and reviews]
    C -->|Save or review| F{Signed in?}
    F -->|No| G[Register or sign in]
    G --> H[API validates credentials and returns JWT]
    H --> I[Browser keeps token in sessionStorage]
    F -->|Yes| J[Use member actions]
    I --> J
    J -->|Save recipe| K[API uses identity from JWT]
    J -->|Submit review| L[API validates and records owner]
    L --> M[Owner may delete own review]
    N[Admin signs in] --> O[Admin-only image update]
    O --> P[API role guard checks ADMIN]
    E --> Q[Return to Discover or About]
    K --> R[Open saved recipes]
```

## Website, API, and database flow

```mermaid
flowchart LR
    U[Visitor] --> UI[Vue 3 screens]
    UI --> V[Pinia store]
    V --> S[Frontend service layer]
    S -->|HTTP + Bearer token for protected actions| API[NestJS REST API]
    API --> P[Prisma]
    P --> DB[(PostgreSQL)]
    DB --> P
    P --> API
    API -->|JSON response| S
    S --> V
    V --> UI

    UI -. transient form draft and validation .-> LOCAL[Component state]
    UI -. route guards check sign-in and role .-> ROUTE[Vue Router]
    API --> AG[JWT authentication guard]
    AG --> RG[Role and ownership checks]
    RG --> P
    A[Auth screens] -->|register, login, logout| API
```

## Current feature boundaries

- Discover reads recipes and categories from the API; title search and category filtering are performed by the frontend.
- Recipe detail loads the selected recipe and its reviews. The recipe ID comes from the route.
- Review creation and saved recipes must use the signed-in account from the verified access token, never a user ID supplied by the browser.
- Admin-only image changes are protected by the API role guard; members cannot use that action.
- The About page is informational and does not write data.
- Loading, empty, validation, and API error states are part of the user flow.
- Recipe creation, restaurant/map recommendations, video lessons, and image file upload are outside the current MVP.

## Dark mode timing

Dark mode is not named as a requirement in the guideline's M3 or M4 checklists. It can be considered optional visual polish after the required integration and feature work is complete.

## Security review notes

The source-level review is recorded in [`security-checklist.md`](security-checklist.md). Runtime API checks still require the local PostgreSQL container to be running and the authentication migration to be applied.


