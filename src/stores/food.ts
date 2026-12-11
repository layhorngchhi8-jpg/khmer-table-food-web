import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { api } from '../services/api'
import { useAuthStore } from './auth'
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
    const auth = useAuthStore()
    loading.value = true; error.value = ''
    try {
      const [loadedRecipes, loadedCategories] = await Promise.all([api.getRecipes(), api.getCategories()])
      recipes.value = loadedRecipes
      categories.value = loadedCategories
      favoriteIds.value = auth.isAuthenticated ? await api.getFavorites() : []
      ready.value = true
    }
    catch { error.value = 'We could not load the recipes. Please try again.' }
    finally { loading.value = false }
  }
  async function loadFavorites() {
    const auth = useAuthStore()
    if (!auth.isAuthenticated) { favoriteIds.value = []; return }
    favoriteIds.value = await api.getFavorites()
  }
  async function loadReviews(recipeId: string) { reviews.value = await api.getReviews(recipeId) }
  async function addReview(review: Pick<Review, 'recipeId' | 'rating' | 'comment'>) { reviews.value.unshift(await api.addReview(review)) }
  async function deleteReview(id: string) {
    const deleted = await api.deleteReview(id)
    if (deleted) reviews.value = reviews.value.filter((review) => review.id !== id)
    return deleted
  }
  async function toggleFavorite(id: string) {
    const auth = useAuthStore()
    if (!auth.isAuthenticated) return
    const previous = favoriteIds.value
    const next = previous.includes(id) ? previous.filter((item) => item !== id) : [...previous, id]
    favoriteIds.value = next
    try { favoriteIds.value = await api.setFavorites(next) }
    catch { favoriteIds.value = previous; error.value = 'We could not update your saved recipes.' }
  }
  return { language, recipes, categories, reviews, query, categoryId, loading, error, ready, favoriteIds, filteredRecipes, load, loadFavorites, loadReviews, addReview, deleteReview, toggleFavorite }
})
