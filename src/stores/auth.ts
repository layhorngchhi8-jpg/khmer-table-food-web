import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { api, TOKEN_KEY } from '../services/api'
import type { AuthSession, SessionUser } from '../services/api'

export const useAuthStore = defineStore('auth', () => {
  const token = ref(sessionStorage.getItem(TOKEN_KEY) ?? '')
  const user = ref<SessionUser | null>(null)
  const busy = ref(false)
  const error = ref('')
  const isAuthenticated = computed(() => Boolean(token.value && user.value))
  const isAdmin = computed(() => user.value?.role === 'ADMIN')

  function acceptSession(session: AuthSession) {
    token.value = session.accessToken
    user.value = session.user
    sessionStorage.setItem(TOKEN_KEY, session.accessToken)
  }

  function clearSession() {
    token.value = ''
    user.value = null
    sessionStorage.removeItem(TOKEN_KEY)
  }

  async function restore() {
    if (!token.value) return
    try {
      user.value = await api.getCurrentUser()
    } catch {
      clearSession()
    }
  }

  async function login(input: { email: string; password: string }) {
    busy.value = true
    error.value = ''
    try {
      acceptSession(await api.login(input))
    } catch (cause) {
      error.value = cause instanceof Error ? cause.message : 'Could not sign in. Please try again.'
      throw cause
    } finally {
      busy.value = false
    }
  }

  async function register(input: { displayName: string; email: string; password: string }) {
    busy.value = true
    error.value = ''
    try {
      acceptSession(await api.register(input))
    } catch (cause) {
      error.value = cause instanceof Error ? cause.message : 'Could not create your account. Please try again.'
      throw cause
    } finally {
      busy.value = false
    }
  }

  async function logout() {
    try {
      if (token.value) await api.logout()
    } catch {
      // Clear the browser session even when the API is temporarily unavailable.
    } finally {
      clearSession()
    }
  }

  return { token, user, busy, error, isAuthenticated, isAdmin, restore, login, register, logout }
})
