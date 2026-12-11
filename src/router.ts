import { createRouter, createWebHistory } from 'vue-router'
import HomeView from './views/HomeView.vue'
import RecipeView from './views/RecipeView.vue'
import FavoritesView from './views/FavoritesView.vue'
import AboutView from './views/AboutView.vue'
import AdminRecipeView from './views/AdminRecipeView.vue'
import MapView from './views/MapView.vue'
import TodayView from './views/TodayView.vue'
import AuthView from './views/AuthView.vue'
import { useAuthStore } from './stores/auth'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    { path: '/recipes/:id', name: 'recipe', component: RecipeView, props: true },
    { path: '/favorites', name: 'favorites', component: FavoritesView, meta: { requiresAuth: true } },
    { path: '/admin/recipes/new', name: 'recipe-new', component: AdminRecipeView, meta: { requiresAuth: true, requiresAdmin: true } },
    { path: '/admin/recipes/:id/edit', name: 'recipe-edit', component: AdminRecipeView, meta: { requiresAuth: true, requiresAdmin: true } },
    { path: '/today', name: 'today', component: TodayView },
    { path: '/map', name: 'map', component: MapView },
    { path: '/about', name: 'about', component: AboutView },
    { path: '/login', name: 'login', component: AuthView, props: { mode: 'login' }, meta: { guestOnly: true } },
    { path: '/register', name: 'register', component: AuthView, props: { mode: 'register' }, meta: { guestOnly: true } },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
  scrollBehavior: () => ({ top: 0 }),
})

router.beforeEach((to) => {
  const auth = useAuthStore()
  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }
  if (to.meta.requiresAdmin && !auth.isAdmin) return { name: 'home' }
  if (to.meta.guestOnly && auth.isAuthenticated) return { name: 'home' }
})
