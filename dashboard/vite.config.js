import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        landing: fileURLToPath(new URL('./landing.html', import.meta.url)),
      },
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api/merchant': { target: 'http://localhost:8000', changeOrigin: true, rewrite: p => p.replace(/^\/api\/merchant/, '') },
      '/api/buyer': { target: 'http://localhost:8001', changeOrigin: true, rewrite: p => p.replace(/^\/api\/buyer/, '') },
    },
  },
})
