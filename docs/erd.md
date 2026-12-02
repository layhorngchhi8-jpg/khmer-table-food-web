# Khmer Table M2 entity relationship diagram

```mermaid
erDiagram
    CATEGORY ||--o{ RECIPE : contains
    RECIPE ||--o{ REVIEW : receives
    USER ||--o{ REVIEW : writes
    USER ||--o{ FAVORITE : saves
    RECIPE ||--o{ FAVORITE : is_saved_in

    CATEGORY {
        string id PK
        string labelEn
        string labelKm
    }
    RECIPE {
        string id PK
        string categoryId FK
        string titleEn
        string titleKm
        string descriptionEn
        string descriptionKm
        string image
        int prepMinutes
        int cookMinutes
        int servings
        string ingredientsEn
        string ingredientsKm
        string instructionsEn
        string instructionsKm
        string author
    }
    USER {
        string id PK
        string displayName
    }
    REVIEW {
        string id PK
        string recipeId FK
        string userId FK
        int rating
        string comment
        datetime createdAt
    }
    FAVORITE {
        string userId PK, FK
        string recipeId PK, FK
        datetime createdAt
    }
```

`Category` to `Recipe`, `Recipe` to `Review`, and `User` to `Review` are one-to-many relationships. `User` and `Recipe` have a many-to-many relationship through `Favorite`; the composite key prevents saving the same recipe twice for one user.
