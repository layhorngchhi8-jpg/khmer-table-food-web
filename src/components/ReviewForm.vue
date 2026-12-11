<script setup lang="ts">
import { ref } from 'vue'
import { useFoodStore } from '../stores/food'

const props = defineProps<{ recipeId: string }>()
const food = useFoodStore()
const rating = ref(5)
const comment = ref('')
const error = ref('')
const submitted = ref(false)
const submitting = ref(false)
async function submit() {
  const text = comment.value.trim()
  if (text.length < 8) { error.value = food.language === 'en' ? 'Please write at least 8 characters.' : 'សូមសរសេរយ៉ាងហោចណាស់ ៨ តួអក្សរ។'; return }
  if (text.length > 300) { error.value = food.language === 'en' ? 'Keep your review under 300 characters.' : 'សូមកុំឱ្យលើស ៣០០ តួអក្សរ។'; return }
  error.value = ''
  submitting.value = true
  try {
    await food.addReview({ recipeId: props.recipeId, rating: rating.value, comment: text })
    comment.value = ''; submitted.value = true
  } catch (cause) {
    error.value = cause instanceof Error ? cause.message : (food.language === 'en' ? 'Your review could not be sent.' : 'មិនអាចផ្ញើមតិបានទេ។')
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <form
    class="review-form"
    @submit.prevent="submit"
  >
    <label
      class="field-label"
      for="rating"
    >{{ food.language === 'en' ? 'Your rating' : 'ពិន្ទុរបស់អ្នក' }}</label>
    <div
      id="rating"
      class="rating-picker"
      role="radiogroup"
      :aria-label="food.language === 'en' ? 'Rating' : 'ពិន្ទុ'"
    >
      <button
        v-for="star in 5"
        :key="star"
        type="button"
        role="radio"
        :aria-checked="rating === star"
        :aria-label="`${star} stars`"
        :class="{ active: star <= rating }"
        @click="rating = star"
      >
        ★
      </button>
    </div>
    <label
      class="field-label"
      for="review-text"
    >{{ food.language === 'en' ? 'Share a note' : 'ចែករំលែកមតិ' }}</label>
    <textarea
      id="review-text"
      v-model="comment"
      rows="3"
      maxlength="300"
      minlength="8"
      required
      :placeholder="food.language === 'en' ? 'What did you think of this dish?' : 'តើអ្នកគិតយ៉ាងណាចំពោះម្ហូបនេះ?'"
    />
    <p
      v-if="error"
      class="form-error"
      role="alert"
    >
      {{ error }}
    </p><p
      v-if="submitted"
      class="form-success"
      role="status"
    >
      {{ food.language === 'en' ? 'Your review has been added.' : 'បានបន្ថែមមតិរបស់អ្នក។' }}
    </p>
    <div class="form-actions">
      <span class="character-count">{{ comment.length }}/300</span><button
        class="button-primary"
        type="submit"
        :disabled="submitting"
      >
        {{ submitting ? (food.language === 'en' ? 'Sending…' : 'កំពុងផ្ញើ…') : (food.language === 'en' ? 'Post review' : 'បង្ហោះមតិ') }} <span>↗</span>
      </button>
    </div>
  </form>
</template>
