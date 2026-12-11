<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { useFoodStore } from '../stores/food'
const food = useFoodStore()
</script>

<template>
  <section class="story-hero">
    <div class="story-hero-copy">
      <div class="eyebrow">
        <span class="eyebrow-line" />{{ food.language === 'en' ? 'OUR STORY · KHMER TABLE' : 'រឿងរ៉ាវរបស់យើង · KHMER TABLE' }}
      </div><h1>{{ food.language === 'en' ? 'Preserving Cambodian culinary heritage,' : 'ថែរក្សាមរតកម្ហូបខ្មែរ' }} <em>{{ food.language === 'en' ? 'one family recipe at a time.' : 'តាមរយៈរូបមន្តគ្រួសារមួយៗ។' }}</em></h1><p>{{ food.language === 'en' ? 'Food carries the voices of our families: a grandmother’s patient stirring, a market morning, a recipe remembered by feel. Khmer Table is a place to keep those stories close and pass them around.' : 'ម្ហូបផ្ទុកសំឡេងគ្រួសារយើង៖ ការកូរយឺតៗរបស់ជីដូន ព្រឹកនៅផ្សារ និងរូបមន្តដែលចងចាំតាមអារម្មណ៍។ Khmer Table ជាកន្លែងរក្សារឿងរ៉ាវទាំងនោះ និងចែករំលែកបន្ត។' }}</p><div class="story-byline">
        <span class="avatar">K</span><span><strong>{{ food.language === 'en' ? 'A note from the Khmer Table team' : 'កំណត់ចំណាំពីក្រុម Khmer Table' }}</strong><small>PHNOM PENH · CAMBODIA</small></span>
      </div>
    </div>
    <div class="story-hero-image">
      <img
        src="https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1400&q=85"
        alt="A home cook preparing a meal to share"
      ><span>{{ food.language === 'en' ? 'The scent of home, shared across generations.' : 'ក្លិនផ្ទះយើង ចែករំលែកឆ្លងជំនាន់។' }}</span>
    </div>
  </section>
  <section class="story-values">
    <div class="story-section-intro">
      <div class="eyebrow">
        <span class="eyebrow-line" />{{ food.language === 'en' ? 'WHY WE GATHER' : 'ហេតុអ្វីយើងជួបជុំគ្នា' }}
      </div><h2>{{ food.language === 'en' ? 'A recipe is more than a list of ingredients.' : 'រូបមន្តមិនមែនគ្រាន់តែជាបញ្ជីគ្រឿងផ្សំទេ។' }}</h2><p>{{ food.language === 'en' ? 'It is the sound of a busy kitchen, the taste of a place, and a memory you can make again.' : 'វាជាសំឡេងផ្ទះបាយដ៏រស់រវើក រសជាតិនៃទីកន្លែង និងអនុស្សាវរីយ៍ដែលយើងអាចបង្កើតឡើងវិញ។' }}</p><img
        src="https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=1000&q=85"
        alt="Fresh herbs and spices for a Cambodian meal"
      >
    </div><div class="value-list">
      <article><span>01</span><div><h3>{{ food.language === 'en' ? 'A taste of home' : 'រសជាតិផ្ទះយើង' }}</h3><p>{{ food.language === 'en' ? 'We celebrate everyday dishes and family favourites, from morning noodles to the curry that takes all afternoon.' : 'យើងអបអរម្ហូបប្រចាំថ្ងៃ និងម្ហូបគ្រួសារពេញនិយម ពីគុយទាវពេលព្រឹកដល់ការីដែលចម្អិនពេញមួយរសៀល។' }}</p></div></article><article><span>02</span><div><h3>{{ food.language === 'en' ? 'Recipes with a story' : 'រូបមន្តដែលមានរឿងរ៉ាវ' }}</h3><p>{{ food.language === 'en' ? 'Every contribution has a person and a memory behind it. We make room for the small details that make each version special.' : 'រូបមន្តនីមួយៗមានមនុស្ស និងអនុស្សាវរីយ៍នៅពីក្រោយ។ យើងទុកកន្លែងសម្រាប់ព័ត៌មានតូចៗដែលធ្វើឱ្យរូបមន្តពិសេស។' }}</p></div></article><article><span>03</span><div><h3>{{ food.language === 'en' ? 'Made to be shared' : 'ចម្អិនដើម្បីចែករំលែក' }}</h3><p>{{ food.language === 'en' ? 'Cook it your way, leave a note, and bring another voice to the table.' : 'ចម្អិនតាមរបៀបរបស់អ្នក ទុកមតិមួយ ហើយនាំសំឡេងថ្មីមកកាន់តុអាហារ។' }}</p></div></article>
    </div>
  </section>
  <section class="story-statistics" aria-label="Khmer Table project facts">
    <div><strong>{{ food.recipes.length }}</strong><span>{{ food.language === 'en' ? 'sample family recipes' : 'រូបមន្តគ្រួសារគំរូ' }}</span></div>
    <div><strong>{{ food.categories.length }}</strong><span>{{ food.language === 'en' ? 'dish collections' : 'ប្រភេទម្ហូប' }}</span></div>
    <div><strong>2</strong><span>{{ food.language === 'en' ? 'content languages' : 'ភាសា' }}</span></div>
  </section>
  <section class="story-callout">
    <div class="eyebrow">
      {{ food.language === 'en' ? 'FROM YOUR KITCHEN TO OURS' : 'ពីផ្ទះបាយអ្នក មកកាន់យើង' }}
    </div><h2>{{ food.language === 'en' ? 'Do you have a cherished family recipe?' : 'តើអ្នកមានរូបមន្តគ្រួសារដែលស្រឡាញ់ទេ?' }}</h2><p>{{ food.language === 'en' ? 'This prototype is a place to discover dishes, save favourites and share a review. Recipe submissions are outside this course MVP.' : 'គំរូនេះអនុញ្ញាតឱ្យស្វែងរកម្ហូប រក្សាទុកម្ហូបពេញចិត្ត និងចែករំលែកមតិ។ ការបញ្ចូលរូបមន្តថ្មីមិនស្ថិតក្នុង MVP នៃមុខវិជ្ជានេះទេ។' }}</p><RouterLink
      to="/"
      class="button-primary"
    >
      {{ food.language === 'en' ? 'Explore the recipes' : 'ស្វែងរករូបមន្ត' }} ↗
    </RouterLink>
  </section>
  <section class="prototype-note">
    <p>{{ food.language === 'en' ? 'Khmer Table is a student prototype with sample recipes and local mock data. Search covers recipe titles; ingredients and instructions are display text.' : 'Khmer Table ជាគំរូសិស្សដែលប្រើរូបមន្តសាកល្បង និងទិន្នន័យក្នុងម៉ាស៊ីន។ ការស្វែងរករកតែចំណងជើង។ គ្រឿងផ្សំ និងវិធីចម្អិនជាអត្ថបទសម្រាប់បង្ហាញ។' }}</p>
  </section>
</template>
