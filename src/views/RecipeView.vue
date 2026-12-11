<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import ReviewForm from '../components/ReviewForm.vue'
import { api } from '../services/api'
import { useAuthStore } from '../stores/auth'
import { useFoodStore } from '../stores/food'

const props = defineProps<{ id: string }>()
const food = useFoodStore()
const auth = useAuthStore()
const route = useRoute()
const router = useRouter()
const recipe = computed(() => food.recipes.find((item) => item.id === props.id))
const category = computed(() => food.categories.find((item) => item.id === recipe.value?.categoryId)?.label[food.language] ?? '')
const ingredients = computed(() => recipe.value?.ingredients[food.language].split('\n') ?? [])
const checkedIngredients = ref<string[]>([])
const imageUrl = ref('')
const imageError = ref('')
const imageSaved = ref(false)
watch(() => props.id, (id) => { checkedIngredients.value = []; void food.loadReviews(id) }, { immediate: true })
watch(recipe, (item) => { imageUrl.value = item?.image ?? ''; imageSaved.value = false }, { immediate: true })
onMounted(() => { if (!food.ready) void food.load() })
function saveRecipe() {
  if (!auth.isAuthenticated) {
    void router.push({ name: 'login', query: { redirect: route.fullPath } })
    return
  }
  void food.toggleFavorite(props.id)
}
function signInToReview() {
  void router.push({ name: 'login', query: { redirect: route.fullPath } })
}
async function saveRecipeImage() {
  imageError.value = ''
  imageSaved.value = false
  try {
    const updated = await api.updateRecipeImage(props.id, imageUrl.value.trim())
    const index = food.recipes.findIndex((item) => item.id === updated.id)
    if (index >= 0) food.recipes[index] = updated
    imageSaved.value = true
  } catch (cause) {
    imageError.value = cause instanceof Error ? cause.message : 'Could not update the image.'
  }
}
async function removeRecipe() {
  if (!window.confirm('Delete this recipe and its reviews? This cannot be undone.')) return
  imageError.value = ''
  try {
    await api.deleteRecipe(props.id)
    food.recipes = food.recipes.filter((item) => item.id !== props.id)
    await router.push({ name: 'home' })
  } catch (cause) {
    imageError.value = cause instanceof Error ? cause.message : 'Could not delete the recipe.'
  }
}
async function uploadRecipeImage(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  imageError.value = ''
  imageSaved.value = false
  try {
    const updated = await api.uploadRecipeImage(props.id, file)
    const index = food.recipes.findIndex((item) => item.id === updated.id)
    if (index >= 0) food.recipes[index] = updated
    imageUrl.value = updated.image
    imageSaved.value = true
  } catch (cause) {
    imageError.value = cause instanceof Error ? cause.message : 'Could not upload the image.'
  } finally {
    input.value = ''
  }
}
</script>

<template>
  <div
    v-if="!food.ready && food.loading"
    class="state-panel page-state"
  >
    <span class="loader" /><p>{{ food.language === 'en' ? 'Finding that recipe…' : 'កំពុងស្វែងរករូបមន្ត…' }}</p>
  </div>
  <div
    v-else-if="!recipe"
    class="state-panel empty-panel page-state"
  >
    <span class="state-icon">?</span><h3>{{ food.language === 'en' ? 'We couldn’t find that recipe.' : 'រកមិនឃើញរូបមន្តនេះទេ។' }}</h3><RouterLink
      class="button-primary"
      to="/"
    >
      {{ food.language === 'en' ? 'Back to recipes' : 'ត្រឡប់ទៅរូបមន្ត' }} ↗
    </RouterLink>
  </div>
  <template v-else>
    <div class="detail-top">
      <RouterLink
        to="/"
        class="back-link"
      >
        ← {{ food.language === 'en' ? 'All recipes' : 'រូបមន្តទាំងអស់' }}
      </RouterLink><span class="detail-crumb">{{ category }} <span>·</span> {{ recipe.author }}</span>
    </div>
    <article class="detail-hero">
      <div class="detail-photo">
        <img
          :src="recipe.image"
          :alt="recipe.title[food.language]"
        ><span class="photo-label">KHMER TABLE · FAMILY RECIPE NO. {{ recipe.id === 'num-banh-chok' ? '01' : recipe.id === 'fish-amok' ? '02' : recipe.id === 'beef-lok-lak' ? '03' : '04' }}</span>
      </div><div class="detail-intro">
        <div class="eyebrow">
          <span class="eyebrow-line" />{{ category.toLocaleUpperCase() }} <span class="eyebrow-spark">✳</span>
        </div><h1 :class="{ 'khmer-display': food.language === 'km' }">{{ recipe.title[food.language] }}<span class="title-period">.</span></h1><p class="detail-description">
          {{ recipe.description[food.language] }}
        </p><div class="detail-byline">
          <div class="avatar detail-avatar">
            {{ recipe.author.slice(0, 1).toUpperCase() }}
          </div><div><strong>{{ recipe.author }}</strong><span>{{ food.language === 'en' ? 'A recipe from the family table' : 'រូបមន្តពីតុអាហារគ្រួសារ' }}</span></div>
        </div><div class="detail-actions">
          <button
            class="button-primary"
            @click="saveRecipe"
          >
            {{ food.favoriteIds.includes(recipe.id) ? '♥' : '♡' }} {{ food.favoriteIds.includes(recipe.id) ? (food.language === 'en' ? 'Saved' : 'បានរក្សាទុក') : (food.language === 'en' ? 'Save recipe' : 'រក្សាទុករូបមន្ត') }}
          </button><span class="detail-note">✳ {{ food.language === 'en' ? 'Made to be shared' : 'ចម្អិនដើម្បីចែករំលែក' }}</span>
        </div>
      </div>
    </article>
    <form v-if="auth.isAdmin" class="admin-image-form" @submit.prevent="saveRecipeImage">
      <div><strong>Admin · Update recipe photo</strong><span>Use a direct image link (HTTPS recommended).</span></div>
      <input v-model="imageUrl" type="url" required maxlength="500" placeholder="https://example.com/recipe-photo.jpg">
      <button class="button-primary" type="submit">Save photo</button>
<label class="button-primary" style="cursor:pointer;text-align:center">Upload from computer<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden @change="uploadRecipeImage"></label>
<RouterLink class="button-primary" :to="{ name: 'recipe-edit', params: { id } }" style="text-align:center">Edit recipe</RouterLink>
<RouterLink class="button-primary" :to="{ name: 'recipe-new' }" style="text-align:center">New recipe</RouterLink>
<button class="button-primary" type="button" style="background:#9b2c1c" @click="removeRecipe">Delete recipe</button>
      <p v-if="imageError" class="form-error" role="alert">{{ imageError }}</p>
      <p v-if="imageSaved" class="form-success" role="status">Recipe photo updated.</p>
    </form>
    <div class="detail-stats">
      <div><span class="stat-icon">◷</span><span class="stat-label">{{ food.language === 'en' ? 'PREP TIME' : 'ពេលរៀបចំ' }}</span><strong>{{ recipe.prepMinutes }} <small>{{ food.language === 'en' ? 'min' : 'នាទី' }}</small></strong></div><div><span class="stat-icon">⌁</span><span class="stat-label">{{ food.language === 'en' ? 'COOK TIME' : 'ពេលចម្អិន' }}</span><strong>{{ recipe.cookMinutes }} <small>{{ food.language === 'en' ? 'min' : 'នាទី' }}</small></strong></div><div><span class="stat-icon">♧</span><span class="stat-label">{{ food.language === 'en' ? 'SERVES' : 'ចំនួនអ្នកញ៉ាំ' }}</span><strong>{{ recipe.servings }} <small>{{ food.language === 'en' ? 'people' : 'នាក់' }}</small></strong></div><div><span class="stat-icon">✳</span><span class="stat-label">{{ food.language === 'en' ? 'DIFFICULTY' : 'កម្រិត' }}</span><strong>{{ food.language === 'en' ? 'Home cook' : 'ចម្អិនផ្ទះ' }}</strong></div>
    </div>
    <section class="recipe-content">
      <div class="ingredients-column">
        <div class="content-heading">
          <div class="eyebrow">
            <span class="eyebrow-line" />{{ food.language === 'en' ? 'WHAT YOU’LL NEED' : 'គ្រឿងផ្សំ' }}
          </div><h2 :class="{ 'khmer-display': food.language === 'km' }">{{ food.language === 'en' ? 'Gather around.' : 'តោះរៀបចំ។' }}</h2><p>{{ food.language === 'en' ? 'The good stuff, nothing fussy.' : 'គ្រឿងផ្សំសាមញ្ញៗ រសជាតិឆ្ងាញ់។' }}</p>
        </div><button class="reset-checklist" type="button" @click="checkedIngredients = []">{{ food.language === 'en' ? 'Reset checklist' : 'កំណត់បញ្ជីឡើងវិញ' }} ↺</button><ul class="ingredient-list">
          <li
            v-for="(line, index) in ingredients"
            :key="line"
            :class="{ checked: checkedIngredients.includes(line) }"
          >
            <label class="ingredient-row"><input v-model="checkedIngredients" type="checkbox" :value="line"><span class="ingredient-index">{{ String(index + 1).padStart(2, '0') }}</span><span class="ingredient-text">{{ line }}</span></label>
          </li>
        </ul>
      </div><div class="instructions-column">
        <div class="content-heading">
          <div class="eyebrow">
            <span class="eyebrow-line" />{{ food.language === 'en' ? 'HOW IT COMES TOGETHER' : 'របៀបចម្អិន' }}
          </div><h2 :class="{ 'khmer-display': food.language === 'km' }">{{ food.language === 'en' ? 'Take your time.' : 'ធ្វើតាមលំដាប់។' }}</h2><p>{{ food.language === 'en' ? 'A little patience makes it better.' : 'ការអត់ធ្មត់បន្តិចធ្វើឱ្យកាន់តែឆ្ងាញ់។' }}</p>
        </div><ol class="instruction-list">
          <li
            v-for="(line, index) in recipe.instructions[food.language].split('\n')"
            :key="line"
          >
            <span class="step-number">{{ String(index + 1).padStart(2, '0') }}</span><p>{{ line }}</p>
          </li>
        </ol><div class="cook-tip">
          <span>✳</span><p><strong>{{ food.language === 'en' ? 'From our kitchen' : 'គន្លឹះពីផ្ទះបាយ' }}</strong><br>{{ food.language === 'en' ? 'Recipes are meant to be adjusted. Taste as you go and make it yours.' : 'អ្នកអាចកែសម្រួលរសជាតិតាមចំណូលចិត្ត។' }}</p>
        </div>
      </div>
    </section>
    <section class="reviews-section">
      <div class="reviews-heading">
        <div>
          <div class="eyebrow">
            <span class="eyebrow-line" />{{ food.language === 'en' ? 'AROUND THE TABLE' : 'ជុំវិញតុអាហារ' }}
          </div><h2 v-if="food.language === 'en'">What people are <em>saying.</em></h2><h2 v-else class="khmer-display">Reviews</h2>
        </div><span class="review-count">{{ food.reviews.length }} {{ food.language === 'en' ? 'notes' : 'មតិ' }}</span>
      </div><div class="reviews-grid">
        <div class="review-list">
          <article
            v-for="review in food.reviews"
            :key="review.id"
            class="review-card"
          >
            <div class="review-card-head">
              <div class="review-avatar">
                {{ review.userName.slice(0, 1) }}
              </div><div><strong>{{ review.userName }}</strong><span>{{ food.language === 'en' ? 'Home cook' : 'អ្នកចម្អិននៅផ្ទះ' }}</span></div><span class="review-stars">{{ '★'.repeat(review.rating) }}<i>{{ '★'.repeat(5 - review.rating) }}</i></span><button
              v-if="auth.user && (review.userId === auth.user.sub || auth.isAdmin)"
                class="delete-review"
                type="button"
                :aria-label="food.language === 'en' ? 'Delete this review' : 'លុបមតិនេះ'"
                @click="food.deleteReview(review.id)"
              >
                {{ food.language === 'en' ? 'Delete' : 'លុប' }}
              </button>
            </div><p>{{ review.comment }}</p>
          </article><div
            v-if="!food.reviews.length"
            class="review-empty"
          >
            {{ food.language === 'en' ? 'Be the first to leave a note.' : 'សូមចែករំលែកមតិមុនគេ។' }}
          </div>
        </div><div class="review-form-card">
          <h3>{{ food.language === 'en' ? 'Pull up a chair.' : 'ចូលរួមចែករំលែក។' }}</h3><p>{{ food.language === 'en' ? 'Made this recipe? Tell us how it went.' : 'បានចម្អិនរូបមន្តនេះទេ? ប្រាប់យើងផង។' }}</p><ReviewForm v-if="auth.isAuthenticated" :recipe-id="recipe.id" /><div v-else class="review-signin"><p>{{ food.language === 'en' ? 'Sign in to save this recipe or leave a review.' : 'សូមចូលគណនីដើម្បីរក្សាទុករូបមន្ត ឬសរសេរមតិ។' }}</p><button class="button-primary" type="button" @click="signInToReview">{{ food.language === 'en' ? 'Sign in' : 'ចូលគណនី' }} ↗</button></div>
        </div>
      </div>
    </section>
  </template>
</template>
