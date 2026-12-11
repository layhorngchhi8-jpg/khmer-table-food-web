<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { useFoodStore } from '../stores/food'
import { useAuthStore } from '../stores/auth'
import type { Recipe } from '../types/recipe'

const props = defineProps<{ recipe: Recipe; index?: number }>()
const food = useFoodStore()
const auth = useAuthStore()
const route = useRoute()
const router = useRouter()
const label = computed(() => food.categories.find((category) => category.id === props.recipe.categoryId)?.label[food.language] ?? '')
function toggleSaved() {
  if (!auth.isAuthenticated) {
    void router.push({ name: 'login', query: { redirect: route.fullPath } })
    return
  }
  void food.toggleFavorite(props.recipe.id)
}
</script>

<template>
  <article
    class="recipe-card"
    :style="{ '--card-delay': `${(index ?? 0) * 70}ms` }"
  >
    <div class="card-image-wrap">
      <RouterLink
        :to="`/recipes/${recipe.id}`"
        class="card-image-link"
        :aria-label="`View ${recipe.title[food.language]}`"
      >
        <img
          class="card-image"
          :src="recipe.image"
          :alt="recipe.title[food.language]"
          loading="lazy"
        ><span class="card-view">{{ food.language === 'en' ? 'View recipe' : 'មើលរូបមន្ត' }} <span>↗</span></span>
      </RouterLink>
      <button
        class="heart-button"
        :class="{ saved: food.favoriteIds.includes(recipe.id) }"
        type="button"
        :aria-label="food.favoriteIds.includes(recipe.id) ? 'Remove from saved recipes' : auth.isAuthenticated ? 'Save recipe' : 'Sign in to save recipe'"
        @click="toggleSaved"
      >
        {{ food.favoriteIds.includes(recipe.id) ? '♥' : '♡' }}
      </button>
      <span class="category-chip">{{ label }}</span>
    </div>
    <div class="card-copy">
      <div class="card-title-row">
        <RouterLink
          :to="`/recipes/${recipe.id}`"
          class="card-title"
          :class="{ 'khmer-display': food.language === 'km' }"
        >
          {{ recipe.title[food.language] }}
        </RouterLink><span class="card-arrow">↗</span>
      </div><p class="card-description">
        {{ recipe.description[food.language] }}
      </p><div class="card-meta">
        <span>◷ {{ recipe.prepMinutes + recipe.cookMinutes }} {{ food.language === 'en' ? 'min' : 'នាទី' }}</span><span>·</span><span>{{ recipe.author }}</span>
      </div>
    </div>
  </article>
</template>
