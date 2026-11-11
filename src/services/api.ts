import seed from '../../data/db.json'
import type { Category, Recipe, Review } from '../types/recipe'

// Local mock API boundary. Replace these functions with fetch calls when a backend exists.
const delay = (ms = 180) => new Promise((resolve) => window.setTimeout(resolve, ms))
let recipes = structuredClone(seed.recipes) as Recipe[]
let reviews = structuredClone(seed.reviews) as Review[]
const categories = seed.categories as Category[]

export const api = {
  async getRecipes(): Promise<Recipe[]> {
    await delay()
    const url = new URL(window.location.href)
    if (url.searchParams.has('demoError')) {
      url.searchParams.delete('demoError')
      window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`)
      throw new Error('Simulated mock API failure')
    }
    return structuredClone(recipes)
  },
  async getRecipe(id: string): Promise<Recipe | undefined> { await delay(); return structuredClone(recipes.find((recipe) => recipe.id === id)) },
  async getCategories(): Promise<Category[]> { await delay(40); return structuredClone(categories) },
  async getReviews(recipeId: string): Promise<Review[]> { await delay(); return structuredClone(reviews.filter((review) => review.recipeId === recipeId)) },
  async addReview(input: Omit<Review, 'id'>): Promise<Review> {
    await delay()
    const review = { ...input, id: `review-${Date.now()}` }
    reviews = [review, ...reviews]
    return structuredClone(review)
  },
  async deleteReview(id: string, userId: string): Promise<boolean> {
    await delay()
    const review = reviews.find((item) => item.id === id)
    if (!review || review.userId !== userId) return false
    reviews = reviews.filter((item) => item.id !== id)
    return true
  },
  async reset(): Promise<void> {
    recipes = structuredClone(seed.recipes) as Recipe[]
    reviews = structuredClone(seed.reviews) as Review[]
  },
}
