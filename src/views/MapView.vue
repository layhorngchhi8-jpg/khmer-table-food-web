<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { api } from '../services/api'
import { useFoodStore } from '../stores/food'
import { MAP_HEIGHT, MAP_WIDTH, mapShapes } from '../data/cambodiaMap'
import RecipeCard from '../components/RecipeCard.vue'
import type { Province, Recipe } from '../types/recipe'

const food = useFoodStore()
const provinces = ref<Province[]>([])
const selectedId = ref('')
const recipes = ref<Recipe[]>([])
const loading = ref(false)
const error = ref('')

const viewBox = `0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`
const tiny = new Set(['kep', 'phnom-penh'])
const lang = computed(() => food.language)
const byId = computed(() => new Map(provinces.value.map((p) => [p.id, p])))
const selected = computed(() => provinces.value.find((p) => p.id === selectedId.value))

onMounted(async () => {
  food.load()
  try { provinces.value = await api.getProvinces() }
  catch { error.value = 'Could not load the map.' }
})

async function select(id: string) {
  const p = byId.value.get(id)
  if (!p) return
  selectedId.value = p.id
  loading.value = true
  error.value = ''
  try { recipes.value = await api.getRecipesByProvince(p.id) }
  catch { error.value = 'Could not load recipes for this province.'; recipes.value = [] }
  finally { loading.value = false }
}
</script>

<template>
  <main class="map-page">
    <header class="map-head">
      <h1>{{ lang === 'en' ? 'Explore by province' : 'ស្វែងរកតាមខេត្ត' }}</h1>
      <p class="section-intro">{{ lang === 'en' ? 'Pick a province to see its recipes. Green provinces have recipes.' : 'ជ្រើសរើសខេត្តដើម្បីមើលរូបមន្ត។ ខេត្តពណ៌បៃតងមានរូបមន្ត។' }}</p>
    </header>
    <p v-if="error" class="form-error" role="alert">{{ error }}</p>
    <div class="map-layout">
      <svg class="map-svg" :viewBox="viewBox" role="group" aria-label="Map of Cambodia provinces">
        <g
          v-for="shape in mapShapes"
          :key="shape.id"
          class="map-province"
          :class="{ active: shape.id === selectedId, has: (byId.get(shape.id)?.recipeCount ?? 0) > 0 }"
          tabindex="0"
          role="button"
          :aria-label="(byId.get(shape.id)?.name[lang] ?? shape.id) + ' (' + (byId.get(shape.id)?.recipeCount ?? 0) + ')'"
          @click="select(shape.id)"
          @keydown.enter="select(shape.id)"
          @keydown.space.prevent="select(shape.id)"
        >
          <path :d="shape.d" />
          <text v-if="!tiny.has(shape.id) || shape.id === selectedId" :x="shape.cx" :y="shape.cy" text-anchor="middle">{{ byId.get(shape.id)?.name[lang] }}</text>
        </g>
      </svg>
      <section class="map-results" aria-live="polite">
        <template v-if="selected">
          <h2>{{ selected.name[lang] }}</h2>
          <p v-if="loading">{{ lang === 'en' ? 'Loading…' : 'កំពុងផ្ទុក…' }}</p>
          <p v-else-if="!recipes.length">{{ lang === 'en' ? 'No recipes from this province yet.' : 'មិនទាន់មានរូបមន្តពីខេត្តនេះទេ។' }}</p>
          <div v-else class="recipe-grid">
            <RecipeCard v-for="(recipe, i) in recipes" :key="recipe.id" :recipe="recipe" :index="i" />
          </div>
        </template>
        <p v-else>{{ lang === 'en' ? 'Select a province on the map.' : 'ជ្រើសរើសខេត្តលើផែនទី។' }}</p>
      </section>
    </div>
  </main>
</template>

<style scoped>
.map-page { padding: 32px 6%; }
.map-layout { display: grid; grid-template-columns: minmax(300px, 1.1fr) 1fr; gap: 32px; align-items: start; }
.map-svg { width: 100%; height: auto; background: #eaf2f6; border-radius: 8px }
.map-province path { fill: #dfe6d5; stroke: #fff; stroke-width: 1.2; cursor: pointer; transition: fill .15s }
.map-province.has path { fill: #a9cf9a }
.map-province:hover path { fill: #8dbd7c }
.map-province.active path { fill: #e08a5f }
.map-province text { font-size: 7px; fill: #26322b; pointer-events: none; font-weight: 600 }
.map-province:focus { outline: none }
.map-province:focus path { stroke: #26322b; stroke-width: 2 }
@media (max-width: 800px) { .map-layout { grid-template-columns: 1fr } }
</style>
