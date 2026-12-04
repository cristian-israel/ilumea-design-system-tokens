import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@cristian-israel/ilumea_ui': fileURLToPath(new URL('../../packages/ui/src/index.ts', import.meta.url)),
      '@cristian-israel/ilumea_app_kit': fileURLToPath(new URL('../../packages/app-kit/src/index.ts', import.meta.url)),
    },
  },
})
