<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { useFoodStore } from '../stores/food'

const props = defineProps<{ mode: 'login' | 'register' }>()
const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const food = useFoodStore()
const isRegister = computed(() => props.mode === 'register')
const displayName = ref('')
const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const formError = ref('')

async function submit() {
  formError.value = ''
  if (isRegister.value && password.value !== confirmPassword.value) {
    formError.value = food.language === 'en' ? 'The passwords do not match.' : 'ពាក្យសម្ងាត់មិនដូចគ្នាទេ។'
    return
  }
  if (password.value.length < 8) {
    formError.value = food.language === 'en' ? 'Use at least 8 characters for your password.' : 'សូមប្រើពាក្យសម្ងាត់យ៉ាងតិច ៨ តួអក្សរ។'
    return
  }

  try {
    if (isRegister.value) {
      await auth.register({ displayName: displayName.value.trim(), email: email.value.trim(), password: password.value })
    } else {
      await auth.login({ email: email.value.trim(), password: password.value })
    }
    await food.loadFavorites()
    const requestedPath = typeof route.query.redirect === 'string' ? route.query.redirect : '/'
    const safePath = requestedPath.startsWith('/') && !requestedPath.startsWith('//') ? requestedPath : '/'
    await router.replace(safePath)
  } catch (cause) {
    formError.value = cause instanceof Error ? cause.message : (food.language === 'en' ? 'Please try again.' : 'សូមព្យាយាមម្ដងទៀត។')
  }
}
</script>

<template>
  <section class="auth-page">
    <div class="auth-card">
      <div class="eyebrow"><span class="eyebrow-line" />{{ food.language === 'en' ? 'WELCOME TO KHMER TABLE' : 'សូមស្វាគមន៍មកកាន់ Khmer Table' }}</div>
      <h1 :class="{ 'khmer-display': food.language === 'km' }">{{ isRegister ? (food.language === 'en' ? 'Join our table.' : 'ចូលរួមតុអាហារ។') : (food.language === 'en' ? 'Welcome back.' : 'សូមស្វាគមន៍ត្រឡប់មកវិញ។') }}</h1>
      <p class="auth-intro">{{ isRegister ? (food.language === 'en' ? 'Create an account to save recipes and share your notes.' : 'បង្កើតគណនីដើម្បីរក្សាទុករូបមន្ត និងចែករំលែកមតិ។') : (food.language === 'en' ? 'Sign in to keep your saved recipes and reviews together.' : 'ចូលគណនីដើម្បីមើលរូបមន្តដែលបានរក្សាទុក និងមតិរបស់អ្នក។') }}</p>

      <form class="auth-form" @submit.prevent="submit">
        <label v-if="isRegister" for="display-name">{{ food.language === 'en' ? 'Name' : 'ឈ្មោះ' }}</label>
        <input v-if="isRegister" id="display-name" v-model="displayName" type="text" autocomplete="name" minlength="2" maxlength="100" required>

        <label for="email">Email</label>
        <input id="email" v-model="email" type="email" autocomplete="email" maxlength="254" required>

        <label for="password">{{ food.language === 'en' ? 'Password' : 'ពាក្យសម្ងាត់' }}</label>
        <input id="password" v-model="password" type="password" :autocomplete="isRegister ? 'new-password' : 'current-password'" minlength="8" maxlength="72" required>

        <template v-if="isRegister">
          <label for="confirm-password">{{ food.language === 'en' ? 'Confirm password' : 'បញ្ជាក់ពាក្យសម្ងាត់' }}</label>
          <input id="confirm-password" v-model="confirmPassword" type="password" autocomplete="new-password" minlength="8" maxlength="72" required>
        </template>

        <p v-if="formError || auth.error" class="form-error" role="alert">{{ formError || auth.error }}</p>
        <button class="button-primary auth-submit" type="submit" :disabled="auth.busy">
          {{ auth.busy ? (food.language === 'en' ? 'Please wait…' : 'សូមរង់ចាំ…') : (isRegister ? (food.language === 'en' ? 'Create account' : 'បង្កើតគណនី') : (food.language === 'en' ? 'Sign in' : 'ចូលគណនី')) }} <span>↗</span>
        </button>
      </form>

      <p class="auth-switch">
        {{ isRegister ? (food.language === 'en' ? 'Already have an account?' : 'មានគណនីរួចហើយ?') : (food.language === 'en' ? 'New to Khmer Table?' : 'ទើបមក Khmer Table មែនទេ?') }}
        <RouterLink :to="isRegister ? '/login' : '/register'">{{ isRegister ? (food.language === 'en' ? 'Sign in' : 'ចូលគណនី') : (food.language === 'en' ? 'Create an account' : 'បង្កើតគណនី') }}</RouterLink>
      </p>
    </div>
  </section>
</template>
