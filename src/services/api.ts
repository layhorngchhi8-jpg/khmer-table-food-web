import type { Category, Province, Recipe, Review } from '../types/recipe'

const API_BASE_URL = 'http://localhost:3000'
const TOKEN_KEY = 'khmer-table-access-token'

export interface RecipeInput {
  titleEn: string; titleKm: string; descriptionEn: string; descriptionKm: string; categoryId: string; provinceId?: string; image: string
  prepMinutes: number; cookMinutes: number; servings: number
  ingredientsEn: string; ingredientsKm: string; instructionsEn: string; instructionsKm: string; author: string
}

export type UserRole = 'MEMBER' | 'ADMIN'
export interface SessionUser {
  sub: string
  email: string
  displayName: string
  role: UserRole
}
export interface AuthSession {
  accessToken: string
  user: SessionUser
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = sessionStorage.getItem(TOKEN_KEY)
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
  })
  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as { message?: string | string[] } | null
    const message = Array.isArray(payload?.message) ? payload.message.join(', ') : payload?.message
    throw new Error(message ?? `API request failed (${response.status})`)
  }
  if (response.status === 204) return undefined as T
  return response.json() as Promise<T>
}

export const api = {
  register(input: { displayName: string; email: string; password: string }) {
    return request<AuthSession>('/auth/register', { method: 'POST', body: JSON.stringify(input) })
  },
  login(input: { email: string; password: string }) {
    return request<AuthSession>('/auth/login', { method: 'POST', body: JSON.stringify(input) })
  },
  getCurrentUser() {
    return request<SessionUser>('/auth/me')
  },
  logout() {
    return request<{ message: string }>('/auth/logout', { method: 'POST' })
  },
  async getRecipes(): Promise<Recipe[]> {
    return request<Recipe[]>('/recipes')
  },
  async getRecipesByProvince(provinceId: string): Promise<Recipe[]> {
    return request<Recipe[]>('/recipes?provinceId=' + encodeURIComponent(provinceId))
  },
  async getRecipe(id: string): Promise<Recipe> {
    return request<Recipe>(`/recipes/${encodeURIComponent(id)}`)
  },
  async createRecipe(input: RecipeInput): Promise<Recipe> {
    return request<Recipe>('/recipes', { method: 'POST', body: JSON.stringify(input) })
  },
  async updateRecipe(id: string, input: Partial<RecipeInput>): Promise<Recipe> {
    return request<Recipe>(`/recipes/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(input) })
  },
  async deleteRecipe(id: string): Promise<void> {
    await request<void>(`/recipes/${encodeURIComponent(id)}`, { method: 'DELETE' })
  },
  async uploadRecipeImage(id: string, file: File): Promise<Recipe> {
    const token = sessionStorage.getItem(TOKEN_KEY)
    const body = new FormData()
    body.append('file', file)
    const response = await fetch(`${API_BASE_URL}/recipes/${encodeURIComponent(id)}/image/upload`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body,
    })
    if (!response.ok) {
      const payload = (await response.json().catch(() => null)) as { message?: string | string[] } | null
      const message = Array.isArray(payload?.message) ? payload.message.join(', ') : payload?.message
      throw new Error(message ?? `Upload failed (${response.status})`)
    }
    return response.json() as Promise<Recipe>
  },
  async updateRecipeImage(id: string, image: string): Promise<Recipe> {
    return request<Recipe>(`/recipes/${encodeURIComponent(id)}/image`, {
      method: 'PATCH',
      body: JSON.stringify({ image }),
    })
  },
  async getTopRated(limit = 6): Promise<(Recipe & { averageRating: number; reviewCount: number })[]> {
    return request('/recommendations/top-rated?limit=' + limit)
  },
  async getProvinces(): Promise<Province[]> {
    return request<Province[]>('/provinces')
  },
  async getCategories(): Promise<Category[]> {
    return request<Category[]>('/categories')
  },
  async getReviews(recipeId: string): Promise<Review[]> {
    return request<Review[]>(`/recipes/${encodeURIComponent(recipeId)}/reviews`)
  },
  async addReview(input: Pick<Review, 'recipeId' | 'rating' | 'comment'>): Promise<Review> {
    return request<Review>(`/recipes/${encodeURIComponent(input.recipeId)}/reviews`, {
      method: 'POST',
      body: JSON.stringify({ rating: input.rating, comment: input.comment }),
    })
  },
  async deleteReview(id: string): Promise<boolean> {
    return request<boolean>(`/reviews/${encodeURIComponent(id)}`, { method: 'DELETE' })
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

export { TOKEN_KEY }
