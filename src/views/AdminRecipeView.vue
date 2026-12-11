<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api, type RecipeInput } from '../services/api'
import type { Province } from '../types/recipe'
import { useFoodStore } from '../stores/food'

const route = useRoute()
const router = useRouter()
const food = useFoodStore()
const id = computed(() => (route.params.id as string | undefined) ?? '')
const editing = computed(() => Boolean(id.value))
const error = ref('')
const busy = ref(false)
const provinces = ref<Province[]>([])
const form = reactive<RecipeInput>({
  titleEn: '', titleKm: '', descriptionEn: '', descriptionKm: '', categoryId: '', provinceId: '', image: '',
  prepMinutes: 10, cookMinutes: 20, servings: 2,
  ingredientsEn: '', ingredientsKm: '', instructionsEn: '', instructionsKm: '', author: '',
})

onMounted(async () => {
  await food.load()
  provinces.value = await api.getProvinces().catch(() => [])
  if (!form.categoryId) form.categoryId = food.categories[0]?.id ?? ''
  if (!editing.value) return
  try {
    const r = await api.getRecipe(id.value)
    Object.assign(form, {
      titleEn: r.title.en, titleKm: r.title.km, descriptionEn: r.description.en, descriptionKm: r.description.km,
      categoryId: r.categoryId, provinceId: r.provinceId ?? '', image: r.image, prepMinutes: r.prepMinutes, cookMinutes: r.cookMinutes, servings: r.servings,
      ingredientsEn: r.ingredients.en, ingredientsKm: r.ingredients.km,
      instructionsEn: r.instructions.en, instructionsKm: r.instructions.km, author: r.author,
    })
  } catch { error.value = 'Recipe not found.' }
})

async function submit() {
  error.value = ''
  busy.value = true
  try {
    const payload = { ...form, provinceId: form.provinceId || undefined, prepMinutes: Number(form.prepMinutes), cookMinutes: Number(form.cookMinutes), servings: Number(form.servings) }
    const saved = editing.value ? await api.updateRecipe(id.value, payload) : await api.createRecipe(payload)
    const i = food.recipes.findIndex((item) => item.id === saved.id)
    if (i >= 0) food.recipes[i] = saved
    else food.recipes.push(saved)
    await router.push({ name: 'recipe', params: { id: saved.id } })
  } catch (cause) {
    error.value = cause instanceof Error ? cause.message : 'Could not save the recipe.'
  } finally { busy.value = false }
}
</script>

<template>
  <main class="auth-page">
    <form class="auth-card admin-recipe-form" @submit.prevent="submit">
      <h1>{{ editing ? 'Edit recipe' : 'New recipe' }}</h1>
      <label>Title (English)<input v-model="form.titleEn" required minlength="3" maxlength="160"></label>
      <label>Title (Khmer)<input v-model="form.titleKm" required maxlength="160"></label>
      <label>Description (English)<textarea v-model="form.descriptionEn" required maxlength="500" rows="2" /></label>
      <label>Description (Khmer)<textarea v-model="form.descriptionKm" required maxlength="500" rows="2" /></label>
      <label>Category
        <select v-model="form.categoryId" required>
          <option v-for="c in food.categories" :key="c.id" :value="c.id">{{ c.label.en }}</option>
        </select>
      </label>
      <label>Province
        <select v-model="form.provinceId">
          <option value="">None</option>
          <option v-for="p in provinces" :key="p.id" :value="p.id">{{ p.name.en }}</option>
        </select>
      </label>
      <label>Image URL<input v-model="form.image" type="url" required maxlength="500" placeholder="https://..."></label>
      <label>Author<input v-model="form.author" required maxlength="120"></label>
      <label>Prep minutes<input v-model.number="form.prepMinutes" type="number" min="0" max="1440" required></label>
      <label>Cook minutes<input v-model.number="form.cookMinutes" type="number" min="0" max="1440" required></label>
      <label>Servings<input v-model.number="form.servings" type="number" min="1" max="100" required></label>
      <label>Ingredients (English, one per line)<textarea v-model="form.ingredientsEn" required rows="4" /></label>
      <label>Ingredients (Khmer)<textarea v-model="form.ingredientsKm" required rows="4" /></label>
      <label>Instructions (English, one per line)<textarea v-model="form.instructionsEn" required rows="4" /></label>
      <label>Instructions (Khmer)<textarea v-model="form.instructionsKm" required rows="4" /></label>
      <p v-if="error" class="form-error" role="alert">{{ error }}</p>
      <button class="button-primary" type="submit" :disabled="busy">{{ busy ? 'Saving…' : 'Save recipe' }}</button>
    </form>
  </main>
</template>

<style scoped>
.admin-recipe-form { display: grid; gap: 12px; max-width: 640px; margin: 24px auto }
.admin-recipe-form label { display: grid; gap: 4px; font-size: 13px }
.admin-recipe-form input, .admin-recipe-form textarea, .admin-recipe-form select { padding: 8px; border: 1px solid #ddd; border-radius: 4px; font: inherit }
</style>
