import type { Category, Recipe, Review } from '../types/recipe'

const API_BASE_URL = 'http://localhost:3000'
const DEMO_USER_ID = 'user-demo'

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      'x-user-id': DEMO_USER_ID,
      ...init.headers,
    },
  })
  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as { message?: string } | null
    throw new Error(payload?.message ?? `API request failed (${response.status})`)
  }
  return response.json() as Promise<T>
}

export const api = {
  async getRecipes(): Promise<Recipe[]> {
    return request<Recipe[]>('/recipes')
  },
  async getRecipe(id: string): Promise<Recipe> {
    return request<Recipe>(`/recipes/${encodeURIComponent(id)}`)
  },
  async getCategories(): Promise<Category[]> {
    return request<Category[]>('/categories')
  },
  async getReviews(recipeId: string): Promise<Review[]> {
    return request<Review[]>(`/recipes/${encodeURIComponent(recipeId)}/reviews`)
  },
  async addReview(input: Pick<Review, 'recipeId' | 'userId' | 'rating' | 'comment'>): Promise<Review> {
    return request<Review>(`/recipes/${encodeURIComponent(input.recipeId)}/reviews`, {
      method: 'POST',
      body: JSON.stringify({ userId: input.userId, rating: input.rating, comment: input.comment }),
    })
  },
  async deleteReview(id: string, userId: string): Promise<boolean> {
    return request<boolean>(`/reviews/${encodeURIComponent(id)}?userId=${encodeURIComponent(userId)}`, {
      method: 'DELETE',
    })
  },
  async getFavorites(): Promise<string[]> {
    return request<string[]>('/users/me/favorites')
  },
  async setFavorites(recipeIds: string[]): Promise<string[]> {
    return request<string[]>('/users/me/favorites', {
      method: 'PUT',
      body: JSON.stringify({ recipeIds }),
    })
  },
}
