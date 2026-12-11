<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import RecipeCard from '../components/RecipeCard.vue'
import { useFoodStore } from '../stores/food'

const food = useFoodStore()
const saved = computed(() => food.recipes.filter((recipe) => food.favoriteIds.includes(recipe.id)))
onMounted(() => { if (!food.ready) void food.load() })
</script>

<template>
  <section class="simple-page favorites-page">
    <div class="favorites-heading">
      <div><div class="eyebrow">
        <span class="eyebrow-line" />{{ food.language === 'en' ? 'YOUR PERSONAL COOKBOOK' : 'សៀវភៅរូបមន្តផ្ទាល់ខ្លួន' }}
      </div><h1 :class="{ 'khmer-display': food.language === 'km' }">{{ food.language === 'en' ? 'Saved Family Recipes' : 'រូបមន្តគ្រួសារដែលបានរក្សាទុក' }}</h1><p class="simple-intro">
        {{ food.language === 'en' ? 'The dishes you want to bring back to the table.' : 'ម្ហូបដែលអ្នកចង់នាំមកកាន់តុអាហារម្ដងទៀត។' }}
      </p></div><div class="saved-summary"><strong>{{ saved.length }}</strong><span>{{ food.language === 'en' ? 'saved recipes' : 'រូបមន្តដែលបានរក្សាទុក' }}</span></div>
    </div><div
      v-if="food.loading"
      class="state-panel"
    >
      <span class="loader" />
    </div><div
      v-else-if="!saved.length"
      class="state-panel empty-panel"
    >
      <span class="state-icon">♡</span><h3>{{ food.language === 'en' ? 'Nothing saved just yet.' : 'មិនទាន់មានម្ហូបដែលបានរក្សាទុកទេ។' }}</h3><p>{{ food.language === 'en' ? 'Tap the heart on a recipe to keep it close.' : 'ចុចបេះដូងលើរូបមន្ត ដើម្បីរក្សាទុក។' }}</p><RouterLink
        class="button-primary"
        to="/"
      >
        {{ food.language === 'en' ? 'Find a recipe' : 'រករូបមន្ត' }} ↗
      </RouterLink>
    </div><div
      v-else
      class="recipe-grid saved-recipe-grid"
    >
      <RecipeCard
        v-for="(recipe, index) in saved"
        :key="recipe.id"
        :recipe="recipe"
        :index="index"
      />
    </div>
  </section>
</template>
