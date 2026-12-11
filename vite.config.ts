import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// strictPort: the API only allows the web origin http://localhost:5173 (CORS),
// so fail loudly instead of silently moving to 5174/5175.
export default defineConfig({ plugins: [vue()], server: { port: 5173, strictPort: true } })
