import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { api } from '../services/api'
import type { Category, Language, Recipe, Review } from '../types/recipe'

export const useFoodStore = defineStore('food', () => {
  const language = ref<Language>('en')
  const recipes = ref<Recipe[]>([])
  const categories = ref<Category[]>([])
  const reviews = ref<Review[]>([])
  const query = ref('')
  const categoryId = ref('all')
  const loading = ref(false)
  const error = ref('')
  const ready = ref(false)
  const favoriteIds = ref<string[]>([])

  const filteredRecipes = computed(() => recipes.value.filter((recipe) => {
    const text = query.value.trim().toLocaleLowerCase()
    const title = recipe.title[language.value].toLocaleLowerCase()
    const matchesText = !text || title.includes(text) || recipe.title.en.toLocaleLowerCase().includes(text)
    return matchesText && (categoryId.value === 'all' || recipe.categoryId === categoryId.value)
  }))

  async function load() {
    if (loading.value || ready.value) return
    loading.value = true; error.value = ''
    try { [recipes.value, categories.value, favoriteIds.value] = await Promise.all([api.getRecipes(), api.getCategories(), api.getFavorites()]); ready.value = true }
    catch { error.value = 'We could not load the recipes. Please try again.' }
    finally { loading.value = false }
  }
  async function loadReviews(recipeId: string) { reviews.value = await api.getReviews(recipeId) }
  async function addReview(review: Pick<Review, 'recipeId' | 'userId' | 'rating' | 'comment'>) { reviews.value.unshift(await api.addReview(review)) }
  async function deleteReview(id: string, userId: string) {
    const deleted = await api.deleteReview(id, userId)
    if (deleted) reviews.value = reviews.value.filter((review) => review.id !== id)
    return deleted
  }
  async function toggleFavorite(id: string) {
    const previous = favoriteIds.value
    const next = previous.includes(id) ? previous.filter((item) => item !== id) : [...previous, id]
    favoriteIds.value = next
    try { favoriteIds.value = await api.setFavorites(next) }
    catch { favoriteIds.value = previous; error.value = 'We could not update your saved recipes.' }
  }
  return { language, recipes, categories, reviews, query, categoryId, loading, error, ready, favoriteIds, filteredRecipes, load, loadReviews, addReview, deleteReview, toggleFavorite }
})
