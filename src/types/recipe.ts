export type Language = 'en' | 'km'

export interface LocalizedText {
  en: string
  km: string
}

export interface Recipe {
  id: string
  title: LocalizedText
  description: LocalizedText
  categoryId: string
  provinceId: string | null
  image: string
  prepMinutes: number
  cookMinutes: number
  servings: number
  ingredients: LocalizedText
  instructions: LocalizedText
  author: string
}

export interface Review {
  id: string
  recipeId: string
  userId: string
  userName: string
  rating: number
  comment: string
}

export interface Category {
  id: string
  label: LocalizedText
}

export interface Province {
  id: string
  name: LocalizedText
  lat: number
  lng: number
  recipeCount: number
}
