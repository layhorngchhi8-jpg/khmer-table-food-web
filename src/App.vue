<script setup lang="ts">
import { computed, onMounted, watch } from 'vue'
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router'
import { useFoodStore } from './stores/food'
import { useAuthStore } from './stores/auth'

const food = useFoodStore()
const auth = useAuthStore()
const route = useRoute()
const router = useRouter()
const isRecipe = computed(() => route.name === 'recipe')
function focusRecipeSearch() {
  if (route.name !== 'home') {
    void router.push({ name: 'home', hash: '#recipes' }).then(() => window.setTimeout(() => document.querySelector<HTMLInputElement>('#recipe-search')?.focus(), 80))
    return
  }
  document.querySelector<HTMLInputElement>('#recipe-search')?.focus()
}
async function signOut() {
  await auth.logout()
  food.favoriteIds = []
  await router.push('/')
}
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
          to="/today"
          class="nav-link"
        >
          {{ food.language === 'en' ? 'Today' : 'ថ្ងៃនេះ' }}
        </RouterLink>
        <RouterLink
          to="/map"
          class="nav-link"
        >
          {{ food.language === 'en' ? 'Map' : 'ផែនទី' }}
        </RouterLink>
        <RouterLink
          v-if="auth.isAuthenticated"
          to="/favorites"
          class="nav-link"
        >
          {{ food.language === 'en' ? 'Saved Recipes' : 'Recipes' }} <span class="nav-count">{{ food.favoriteIds.length }}</span>
        </RouterLink>
        <RouterLink
          to="/about"
          class="nav-link nav-about"
        >
          {{ food.language === 'en' ? 'About' : 'អំពីយើង' }}
        </RouterLink>
      </nav>
      <div class="header-end">
        <button class="header-search" type="button" :aria-label="food.language === 'en' ? 'Search recipes' : 'ស្វែងរករូបមន្ត'" @click="focusRecipeSearch"><span>⌕</span><span>{{ food.language === 'en' ? 'Search' : 'ស្វែងរក' }}</span></button><span class="header-note">{{ food.language === 'en' ? 'A taste of home' : 'រសជាតិផ្ទះយើង' }}</span><RouterLink v-if="!auth.isAuthenticated" class="auth-nav-link" to="/login">{{ food.language === 'en' ? 'Sign in' : 'ចូលគណនី' }}</RouterLink><RouterLink v-if="!auth.isAuthenticated" class="auth-nav-link auth-nav-primary" to="/register">{{ food.language === 'en' ? 'Join' : 'ចុះឈ្មោះ' }}</RouterLink><button
          class="language-toggle"
          type="button"
          @click="food.language = food.language === 'en' ? 'km' : 'en'"
        >
          {{ food.language === 'en' ? 'ខ្មែរ' : 'EN' }}
        </button><div v-if="auth.user" class="profile-chip" :aria-label="`${auth.user.displayName} (${auth.user.role.toLocaleLowerCase()})`">
          <span class="profile-name">{{ auth.user.displayName }}<small v-if="auth.isAdmin">Admin</small></span><span class="avatar">{{ auth.user.displayName.slice(0, 1).toUpperCase() }}</span><button class="sign-out-button" type="button" @click="signOut">{{ food.language === 'en' ? 'Sign out' : 'ចាកចេញ' }}</button>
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
