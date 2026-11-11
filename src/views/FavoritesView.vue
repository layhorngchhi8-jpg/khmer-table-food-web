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
  <section class="simple-page">
    <div class="eyebrow">
      <span class="eyebrow-line" />{{ food.language === 'en' ? 'YOUR LITTLE COLLECTION' : 'ម្ហូបដែលអ្នកបានរក្សាទុក' }}
    </div><h1>{{ food.language === 'en' ? 'For another' : 'សម្រាប់ម្ដងទៀត' }}<br><em>{{ food.language === 'en' ? 'day.' : 'ក្រោយ។' }}</em></h1><p class="simple-intro">
      {{ food.language === 'en' ? 'The dishes you want to come back to.' : 'ម្ហូបដែលអ្នកចង់ត្រឡប់មករកម្ដងទៀត។' }}
    </p><div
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
      class="recipe-grid"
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
