<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import RecipeCard from '../components/RecipeCard.vue'
import { useFoodStore } from '../stores/food'

const food = useFoodStore()
const featured = computed(() => food.recipes.find((recipe) => recipe.id === 'fish-amok') ?? food.recipes[0])
</script>

<template>
  <section class="hero">
    <div class="hero-copy">
      <div class="eyebrow">
        <span class="eyebrow-line" />{{ food.language === 'en' ? 'THE KHMER KITCHEN, SHARED' : 'ចែករំលែករសជាតិខ្មែរ' }}<span class="eyebrow-spark">✳</span>
      </div><h1 :class="{ 'khmer-display': food.language === 'km' }">{{ food.language === 'en' ? 'A little taste of' : 'រសជាតិផ្ទះ' }}<br><em>{{ food.language === 'en' ? 'home.' : 'យើង។' }}</em></h1><p class="hero-description">
        {{ food.language === 'en' ? 'The recipes we learned by heart, passed around the table, and made our own.' : 'រូបមន្តដែលយើងចេះចាំ ចែករំលែកជុំវិញតុ និងបន្ថែមរសជាតិផ្ទាល់ខ្លួន។' }}
      </p><div class="hero-stats">
        <div><strong>{{ food.recipes.length }}</strong><span>{{ food.language === 'en' ? 'family recipes' : 'រូបមន្តគ្រួសារ' }}</span></div>
        <i />
        <div><strong>{{ food.categories.length }}</strong><span>{{ food.language === 'en' ? 'kitchen collections' : 'ប្រភេទម្ហូប' }}</span></div>
      </div><a
        class="hero-cta"
        href="#recipes"
      >{{ food.language === 'en' ? 'Find something delicious' : 'រកម្ហូបឆ្ងាញ់' }} <span>↓</span></a><div class="hero-footnote">
        <span class="tiny-star">✳</span>{{ food.language === 'en' ? 'Made with love in Cambodia' : 'ធ្វើដោយក្តីស្រឡាញ់នៅកម្ពុជា' }}
      </div>
    </div>
    <div
      v-if="featured"
      class="hero-art"
    >
      <img
        :src="featured.image"
        :alt="featured.title[food.language]"
      ><div class="hero-image-wash" /><div class="hero-stamp">
        <span>{{ food.language === 'en' ? 'FAMILY FAVOURITE' : 'ម្ហូបគ្រួសារពេញនិយម' }}</span><strong>✳</strong><span>{{ food.language === 'en' ? 'CAMBODIAN COMFORT FOOD' : 'រសជាតិខ្មែរ' }}</span>
      </div><div class="hero-image-caption">
        <span>{{ food.language === 'en' ? 'FROM OUR FAMILY TABLE' : 'ពីតុអាហារគ្រួសារយើង' }}</span><strong>{{ featured.title[food.language] }}</strong><span>{{ featured.description[food.language] }}</span>
        <RouterLink class="hero-feature-link" :to="`/recipes/${featured.id}`">{{ food.language === 'en' ? 'Read the recipe' : 'មើលរូបមន្ត' }} <span>↗</span></RouterLink>
      </div><div class="hero-side-note">
        KHMER TABLE · PHNOM PENH
      </div>
    </div>
    <div v-else class="hero-art hero-art-loading" aria-hidden="true" />
    <div class="hero-index">
      01 <span>—</span> {{ String(food.recipes.length).padStart(2, '0') }}
    </div>
  </section>

  <section
    id="recipes"
    class="collection-section"
  >
    <div class="section-heading">
      <div>
        <div class="eyebrow section-eyebrow">
          <span class="eyebrow-line" />{{ food.language === 'en' ? 'FROM OUR KITCHENS' : 'ពីផ្ទះបាយរបស់យើង' }}
        </div><h2 :class="{ 'khmer-display': food.language === 'km' }">{{ food.language === 'en' ? 'Good food, good' : 'ម្ហូបឆ្ងាញ់' }} <em>{{ food.language === 'en' ? 'company.' : 'ចែករំលែក។' }}</em></h2>
      </div><p class="section-intro">
        {{ food.language === 'en' ? 'Every dish has a story. Here are a few we love to tell.' : 'ម្ហូបនីមួយៗសុទ្ធតែមានរឿងរ៉ាវ។ នេះជាម្ហូបខ្លះៗដែលយើងចូលចិត្ត។' }}
      </p>
    </div>
    <div class="filter-bar">
      <div
        class="category-filters"
        role="group"
        :aria-label="food.language === 'en' ? 'Filter by category' : 'ចម្រោះតាមប្រភេទ'"
      >
        <button
          class="filter-chip"
          :class="{ selected: food.categoryId === 'all' }"
          @click="food.categoryId = 'all'"
        >
          {{ food.language === 'en' ? 'All dishes' : 'ម្ហូបទាំងអស់' }} <span>{{ food.recipes.length }}</span>
        </button><button
          v-for="category in food.categories"
          :key="category.id"
          class="filter-chip"
          :class="{ selected: food.categoryId === category.id }"
          @click="food.categoryId = category.id"
        >
          {{ category.label[food.language] }}
        </button>
      </div><label class="search-field"><span>⌕</span><input
        id="recipe-search"
        v-model="food.query"
        type="search"
        :placeholder="food.language === 'en' ? 'Find a dish…' : 'ស្វែងរកម្ហូប…'"
      ><kbd>↵</kbd></label>
    </div>
    <div
      v-if="food.loading"
      class="state-panel"
    >
      <span class="loader" /><p>{{ food.language === 'en' ? 'Setting the table…' : 'កំពុងរៀបចំតុ…' }}</p>
    </div><div
      v-else-if="food.error"
      class="state-panel error-panel"
    >
      <span class="state-icon">!</span><h3>{{ food.language === 'en' ? 'The kitchen is quiet.' : 'ផ្ទះបាយស្ងាត់។' }}</h3><p>{{ food.error }}</p><button
        class="button-outline"
        @click="food.load()"
      >
        {{ food.language === 'en' ? 'Try again' : 'ព្យាយាមម្ដងទៀត' }}
      </button>
    </div><div
      v-else-if="!food.filteredRecipes.length"
      class="state-panel empty-panel"
    >
      <span class="state-icon">⌕</span><h3>{{ food.language === 'en' ? 'Nothing on the menu yet.' : 'មិនទាន់មានម្ហូបនេះទេ។' }}</h3><p>{{ food.language === 'en' ? 'Try another search or browse all dishes.' : 'សាកស្វែងរកម្ហូបផ្សេង ឬមើលម្ហូបទាំងអស់។' }}</p><button
        class="button-outline"
        @click="food.query = ''; food.categoryId = 'all'"
      >
        {{ food.language === 'en' ? 'See all dishes' : 'មើលម្ហូបទាំងអស់' }}
      </button>
    </div><div
      v-else
      class="recipe-grid"
    >
      <RecipeCard
        v-for="(recipe, index) in food.filteredRecipes"
        :key="recipe.id"
        :recipe="recipe"
        :index="index"
      />
    </div>
    <div
      v-if="!food.loading && !food.error && food.filteredRecipes.length"
      class="collection-end"
    >
      <span>✳</span> {{ food.language === 'en' ? 'A few favourites, made to be shared.' : 'ម្ហូបពេញនិយម សម្រាប់ចែករំលែក។' }} <span>✳</span>
    </div>
  </section>

  <section class="quote-band">
    <span class="quote-mark">“</span><p v-if="food.language === 'en'">
      The best recipes aren’t written down.<br>They’re <em>remembered together.</em>
    </p><p v-else>
      រូបមន្តឆ្ងាញ់បំផុតមិនបានសរសេរទុកទេ។<br>យើងចងចាំវា <em>ជាមួយគ្នា។</em>
    </p><span class="quote-credit">A KHMER KITCHEN SAYING <span>✳</span></span>
  </section>
</template>
