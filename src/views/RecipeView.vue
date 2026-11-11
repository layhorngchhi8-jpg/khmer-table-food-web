<script setup lang="ts">
import { computed, onMounted, watch } from 'vue'
import { RouterLink } from 'vue-router'
import ReviewForm from '../components/ReviewForm.vue'
import { useFoodStore } from '../stores/food'

const props = defineProps<{ id: string }>()
const food = useFoodStore()
const recipe = computed(() => food.recipes.find((item) => item.id === props.id))
const category = computed(() => food.categories.find((item) => item.id === recipe.value?.categoryId)?.label[food.language] ?? '')
watch(() => props.id, (id) => { void food.loadReviews(id) }, { immediate: true })
onMounted(() => { if (!food.ready) void food.load() })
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
        </div><h1>{{ recipe.title[food.language] }}<span class="title-period">.</span></h1><p class="detail-description">
          {{ recipe.description[food.language] }}
        </p><div class="detail-byline">
          <div class="avatar detail-avatar">
            {{ recipe.author.slice(0, 1).toUpperCase() }}
          </div><div><strong>{{ recipe.author }}</strong><span>{{ food.language === 'en' ? 'A recipe from the family table' : 'រូបមន្តពីតុអាហារគ្រួសារ' }}</span></div>
        </div><div class="detail-actions">
          <button
            class="button-primary"
            @click="food.toggleFavorite(recipe.id)"
          >
            {{ food.favoriteIds.includes(recipe.id) ? '♥' : '♡' }} {{ food.favoriteIds.includes(recipe.id) ? (food.language === 'en' ? 'Saved' : 'បានរក្សាទុក') : (food.language === 'en' ? 'Save recipe' : 'រក្សាទុករូបមន្ត') }}
          </button><span class="detail-note">✳ {{ food.language === 'en' ? 'Made to be shared' : 'ចម្អិនដើម្បីចែករំលែក' }}</span>
        </div>
      </div>
    </article>
    <div class="detail-stats">
      <div><span class="stat-icon">◷</span><span class="stat-label">{{ food.language === 'en' ? 'PREP TIME' : 'ពេលរៀបចំ' }}</span><strong>{{ recipe.prepMinutes }} <small>{{ food.language === 'en' ? 'min' : 'នាទី' }}</small></strong></div><div><span class="stat-icon">⌁</span><span class="stat-label">{{ food.language === 'en' ? 'COOK TIME' : 'ពេលចម្អិន' }}</span><strong>{{ recipe.cookMinutes }} <small>{{ food.language === 'en' ? 'min' : 'នាទី' }}</small></strong></div><div><span class="stat-icon">♧</span><span class="stat-label">{{ food.language === 'en' ? 'SERVES' : 'ចំនួនអ្នកញ៉ាំ' }}</span><strong>{{ recipe.servings }} <small>{{ food.language === 'en' ? 'people' : 'នាក់' }}</small></strong></div><div><span class="stat-icon">✳</span><span class="stat-label">{{ food.language === 'en' ? 'DIFFICULTY' : 'កម្រិត' }}</span><strong>{{ food.language === 'en' ? 'Home cook' : 'ចម្អិនផ្ទះ' }}</strong></div>
    </div>
    <section class="recipe-content">
      <div class="ingredients-column">
        <div class="content-heading">
          <div class="eyebrow">
            <span class="eyebrow-line" />{{ food.language === 'en' ? 'WHAT YOU’LL NEED' : 'គ្រឿងផ្សំ' }}
          </div><h2>{{ food.language === 'en' ? 'Gather around.' : 'តោះរៀបចំ។' }}</h2><p>{{ food.language === 'en' ? 'The good stuff, nothing fussy.' : 'គ្រឿងផ្សំសាមញ្ញៗ រសជាតិឆ្ងាញ់។' }}</p>
        </div><ul class="ingredient-list">
          <li
            v-for="(line, index) in recipe.ingredients[food.language].split('\n')"
            :key="line"
          >
            <span class="ingredient-index">{{ String(index + 1).padStart(2, '0') }}</span>{{ line }}<span class="ingredient-check">○</span>
          </li>
        </ul>
      </div><div class="instructions-column">
        <div class="content-heading">
          <div class="eyebrow">
            <span class="eyebrow-line" />{{ food.language === 'en' ? 'HOW IT COMES TOGETHER' : 'របៀបចម្អិន' }}
          </div><h2>{{ food.language === 'en' ? 'Take your time.' : 'ធ្វើតាមលំដាប់។' }}</h2><p>{{ food.language === 'en' ? 'A little patience makes it better.' : 'ការអត់ធ្មត់បន្តិចធ្វើឱ្យកាន់តែឆ្ងាញ់។' }}</p>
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
          </div><h2>{{ food.language === 'en' ? 'What people are' : 'អ្នកទាំងអស់គ្នា' }} <em>{{ food.language === 'en' ? 'saying.' : 'និយាយថា។' }}</em></h2>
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
                v-if="review.userId === 'user-demo'"
                class="delete-review"
                type="button"
                :aria-label="food.language === 'en' ? 'Delete your review' : 'លុបមតិរបស់អ្នក'"
                @click="food.deleteReview(review.id, 'user-demo')"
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
          <h3>{{ food.language === 'en' ? 'Pull up a chair.' : 'ចូលរួមចែករំលែក។' }}</h3><p>{{ food.language === 'en' ? 'Made this recipe? Tell us how it went.' : 'បានចម្អិនរូបមន្តនេះទេ? ប្រាប់យើងផង។' }}</p><ReviewForm :recipe-id="recipe.id" />
        </div>
      </div>
    </section>
  </template>
</template>
