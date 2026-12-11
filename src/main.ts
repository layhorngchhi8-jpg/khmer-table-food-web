import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import { router } from './router'
import { useAuthStore } from './stores/auth'
import './style.css'
import './type-scale.css'
import './stitch-fidelity.css'

const app = createApp(App)
const pinia = createPinia()
app.use(pinia)

async function start() {
  const auth = useAuthStore(pinia)
  await auth.restore()
  app.use(router)
  app.mount('#app')
}

void start()
