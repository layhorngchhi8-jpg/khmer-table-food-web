<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { api } from '../services/api'
import { useFoodStore } from '../stores/food'
import RecipeCard from '../components/RecipeCard.vue'
import type { Recipe } from '../types/recipe'

type Rated = Recipe & { averageRating: number; reviewCount: number }

const food = useFoodStore()
const lang = computed(() => food.language)
const SLICES = 8
const COLORS = ['#1f6b45', '#c8502d', '#d9a441', '#3b7f9a', '#7a5a9a', '#5c8a3a', '#b5475f', '#8a6d3b']
const wheelRecipes = ref<Recipe[]>([])
const rotation = ref(0)
const spinning = ref(false)
const winner = ref<Recipe | null>(null)
const topRated = ref<Rated[]>([])
const topError = ref('')
const reduceMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

function shuffle<T>(items: T[]): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}
function refill() {
  wheelRecipes.value = shuffle(food.recipes).slice(0, SLICES)
  winner.value = null
}

onMounted(async () => {
  await food.load()
  refill()
  try { topRated.value = (await api.getTopRated(6)) as Rated[] }
  catch { topError.value = 'Could not load top-rated recipes.' }
})

const slice = computed(() => 360 / Math.max(wheelRecipes.value.length, 1))
function polar(angle: number, r: number) {
  const rad = ((angle - 90) * Math.PI) / 180
  return [100 + r * Math.cos(rad), 100 + r * Math.sin(rad)]
}
function slicePath(i: number) {
  const [x1, y1] = polar(i * slice.value, 98)
  const [x2, y2] = polar((i + 1) * slice.value, 98)
  return `M100 100 L${x1.toFixed(2)} ${y1.toFixed(2)} A98 98 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`
}
function short(text: string) { return text.length > 14 ? text.slice(0, 13) + '…' : text }

function spin() {
  if (spinning.value || !wheelRecipes.value.length) return
  winner.value = null
  spinning.value = true
  rotation.value += 360 * 5 + Math.floor(Math.random() * 360)
  if (reduceMotion) finish()
}
function finish() {
  if (!spinning.value) return
  spinning.value = false
  const pointer = (360 - (rotation.value % 360)) % 360
  winner.value = wheelRecipes.value[Math.floor(pointer / slice.value)] ?? null
}
</script>

<template>
  <main class="today-page">
    <header class="today-head">
      <h1>{{ lang === 'en' ? 'What shall we cook today?' : 'ថ្ងៃនេះធ្វើម្ហូបអ្វីល្អ?' }}</h1>
      <p class="section-intro">{{ lang === 'en' ? 'Spin the wheel for a surprise, or pick from the best-rated dishes.' : 'បង្វិលកង់ដើម្បីរកម្ហូបថ្ងៃនេះ ឬជ្រើសពីម្ហូបដែលមានការវាយតម្លៃខ្ពស់។' }}</p>
    </header>

    <section class="wheel-section" aria-labelledby="wheel-title">
      <h2 id="wheel-title">{{ lang === 'en' ? 'Spin the wheel' : 'បង្វិលកង់' }}</h2>
      <div class="wheel-wrap">
        <div class="wheel-pointer" aria-hidden="true">▼</div>
        <svg class="wheel" viewBox="0 0 200 200" :style="{ transform: `rotate(${rotation}deg)`, transition: reduceMotion ? 'none' : 'transform 4s cubic-bezier(.17,.67,.2,1)' }" @transitionend="finish" aria-hidden="true">
          <g v-for="(recipe, i) in wheelRecipes" :key="recipe.id">
            <path :d="slicePath(i)" :fill="COLORS[i % COLORS.length]" stroke="#fff" stroke-width="1" />
            <text :transform="`rotate(${i * slice + slice / 2 - 90} 100 100)`" x="180" y="103" text-anchor="end" fill="#fff" font-size="9">{{ short(recipe.title[lang]) }}</text>
          </g>
        </svg>
      </div>
      <div class="wheel-actions">
        <button class="button-primary" type="button" :disabled="spinning || !wheelRecipes.length" @click="spin">{{ spinning ? (lang === 'en' ? 'Spinning…' : 'កំពុងបង្វិល…') : (lang === 'en' ? 'Spin!' : 'បង្វិល!') }}</button>
        <button class="button-secondary" type="button" :disabled="spinning" @click="refill">{{ lang === 'en' ? 'New dishes' : 'ម្ហូបថ្មី' }}</button>
      </div>
      <div class="wheel-result" aria-live="polite">
        <template v-if="winner">
          <p>{{ lang === 'en' ? 'Today you could cook:' : 'ថ្ងៃនេះអ្នកអាចធ្វើ៖' }}</p>
          <RecipeCard :recipe="winner" :index="0" />
          <RouterLink :to="{ name: 'recipe', params: { id: winner.id } }">{{ lang === 'en' ? 'Open recipe' : 'មើលរូបមន្ត' }}</RouterLink>
        </template>
      </div>
    </section>

    <section aria-labelledby="top-title">
      <h2 id="top-title">{{ lang === 'en' ? 'Top rated by our cooks' : 'ម្ហូបដែលមានការវាយតម្លៃខ្ពស់' }}</h2>
      <p v-if="topError" class="form-error" role="alert">{{ topError }}</p>
      <p v-else-if="!topRated.length">{{ lang === 'en' ? 'No reviews yet. Be the first to rate a recipe!' : 'មិនទាន់មានការវាយតម្លៃទេ។' }}</p>
      <div v-else class="recipe-grid">
        <div v-for="(recipe, i) in topRated" :key="recipe.id" class="top-item">
          <p class="top-score">★ {{ recipe.averageRating.toFixed(1) }} <span>({{ recipe.reviewCount }})</span></p>
          <RecipeCard :recipe="recipe" :index="i" />
        </div>
      </div>
    </section>
  </main>
</template>

<style scoped>
.today-page { padding: 32px 6%; display: grid; gap: 40px }
.wheel-section { display: grid; justify-items: center; gap: 16px }
.wheel-wrap { position: relative; width: min(360px, 80vw) }
.wheel { width: 100%; height: auto; border-radius: 50%; box-shadow: 0 6px 24px rgba(0,0,0,.15) }
.wheel-pointer { position: absolute; top: -18px; left: 50%; transform: translateX(-50%); font-size: 28px; color: #c8502d; z-index: 1 }
.wheel-actions { display: flex; gap: 12px }
.wheel-result { max-width: 320px; text-align: center; display: grid; gap: 8px }
.top-score { font-weight: 600; color: #c8502d; margin-bottom: 6px }
.top-score span { color: #7d8177; font-weight: 400 }
</style>
