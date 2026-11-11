# M1 wireframes · Khmer Table

Low-fidelity screen plans for the prototype. The implemented interface follows these layouts; the blocks below are intentionally tool-independent and can be replaced with photographed sketches.

## 1. Discover / recipe list (`/`)

```text
┌─────────────────────────────────────────────────────────────┐
│ kt. khmertable       Discover   Saved recipes (n)  ខ្មែរ  L │
├─────────────────────────────────────────────────────────────┤
│ THE KHMER KITCHEN, SHARED        ┌────────────────────────┐ │
│ A little taste of                 │                        │ │
│ home.                             │  featured Khmer dish  │ │
│ Story + browse CTA                │                        │ │
├───────────────────────────────────┴────────────────────────┤
│ FROM OUR KITCHENS        Good food, good company.            │
│ [All] [Noodles] [Soups] [Rice] [Snacks]      [Search title] │
│ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐         │
│ │ photo ♡  │ │ photo ♡  │ │ photo ♡  │ │ photo ♡  │         │
│ │ title    │ │ title    │ │ title    │ │ title    │         │
│ │ time/by  │ │ time/by  │ │ time/by  │ │ time/by  │         │
│ └──────────┘ └──────────┘ └──────────┘ └──────────┘         │
└─────────────────────────────────────────────────────────────┘
```

## 2. Recipe detail (`/recipes/:id`)

```text
┌─────────────────────────────────────────────────────────────┐
│ ← All recipes                                  Category · By│
│ ┌─────────────────────────────┐  CATEGORY                   │
│ │                             │  Recipe name                │
│ │        dish photo           │  Short description          │
│ │                             │  Author     [♡ Save recipe] │
│ └─────────────────────────────┘                             │
│       Prep time     Cook time     Serves      Difficulty    │
├─────────────────────────────────────────────────────────────┤
│ WHAT YOU'LL NEED              HOW IT COMES TOGETHER          │
│ Gather around.                Take your time.                │
│ 01 Ingredient                 01 Step                        │
│ 02 Ingredient                 02 Step                        │
│ 03 Ingredient                 03 Step                        │
├─────────────────────────────────────────────────────────────┤
│ AROUND THE TABLE · reviews                 [review form]    │
└─────────────────────────────────────────────────────────────┘
```

## 3. Saved recipes (`/favorites`)

```text
┌─────────────────────────────────────────────────────────────┐
│ YOUR LITTLE COLLECTION                                      │
│ For another day.                                             │
│ [recipe card] [recipe card] [recipe card]                    │
│ Empty state: “Nothing saved just yet” + Find a recipe link  │
└─────────────────────────────────────────────────────────────┘
```

## 4. About (`/about`)

```text
┌─────────────────────────────────────────────────────────────┐
│ A NOTE FROM US                                               │
│ Food brings us back.                                         │
│ Short project story, prototype boundary and search note.     │
│ ← Back to the recipes                                        │
└─────────────────────────────────────────────────────────────┘
```
