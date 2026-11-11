<script setup lang="ts">
import { computed, onMounted, watch } from 'vue'
import { RouterLink, RouterView, useRoute } from 'vue-router'
import { useFoodStore } from './stores/food'

const food = useFoodStore()
const route = useRoute()
const isRecipe = computed(() => route.name === 'recipe')
onMounted(() => { void food.load() })
watch(() => food.language, (language) => { document.documentElement.lang = language === 'km' ? 'km' : 'en' }, { immediate: true })
</script>

<template>
  <div class="site-shell">
    <header class="topbar">
      <RouterLink
        class="brand"
        to="/"
        aria-label="Khmer Table home"
      >
        <span class="brand-mark">kt.</span><span>khmer<span class="brand-light">table</span></span>
      </RouterLink>
      <nav
        class="main-nav"
        aria-label="Main navigation"
      >
        <RouterLink
          to="/"
          class="nav-link"
        >
          {{ food.language === 'en' ? 'Discover' : 'ស្វែងយល់' }}
        </RouterLink>
        <RouterLink
          to="/#recipes"
          class="nav-link nav-recipes"
        >
          {{ food.language === 'en' ? 'Recipes' : 'រូបមន្ត' }}
        </RouterLink>
        <RouterLink
          to="/favorites"
          class="nav-link"
        >
          {{ food.language === 'en' ? 'Saved recipes' : 'ម្ហូបដែលបានរក្សាទុក' }} <span class="nav-count">{{ food.favoriteIds.length }}</span>
        </RouterLink>
        <RouterLink
          to="/about"
          class="nav-link nav-about"
        >
          {{ food.language === 'en' ? 'Our story' : 'រឿងរ៉ាវរបស់យើង' }}
        </RouterLink>
      </nav>
      <div class="header-end">
        <span class="header-note">{{ food.language === 'en' ? 'A taste of home' : 'រសជាតិផ្ទះយើង' }}</span><button
          class="language-toggle"
          type="button"
          @click="food.language = food.language === 'en' ? 'km' : 'en'"
        >
          {{ food.language === 'en' ? 'ខ្មែរ' : 'EN' }}
        </button><div
          class="avatar"
          aria-label="Demo account: Lina"
        >
          L
        </div>
      </div>
    </header>
    <main><RouterView /></main>
    <footer class="footer">
      <RouterLink
        class="footer-brand"
        to="/"
      >
        khmer<span>table</span>
      </RouterLink><p>{{ food.language === 'en' ? 'Recipes, stories and the flavours we grew up with.' : 'ម្ហូប រឿងរ៉ាវ និងរសជាតិដែលយើងធំដឹងក្តីជាមួយ។' }}</p><RouterLink
        to="/about"
        class="footer-link"
      >
        {{ food.language === 'en' ? 'About this project' : 'អំពីគម្រោងនេះ' }}
      </RouterLink><span class="footer-note">{{ isRecipe ? '✳' : '✳' }} · Phnom Penh & everywhere</span>
    </footer>
  </div>
</template>
