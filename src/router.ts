import { createRouter, createWebHistory } from 'vue-router'
import HomeView from './views/HomeView.vue'
import RecipeView from './views/RecipeView.vue'
import FavoritesView from './views/FavoritesView.vue'
import AboutView from './views/AboutView.vue'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    { path: '/recipes/:id', name: 'recipe', component: RecipeView, props: true },
    { path: '/favorites', name: 'favorites', component: FavoritesView },
    { path: '/about', name: 'about', component: AboutView },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
  scrollBehavior: () => ({ top: 0 }),
})
