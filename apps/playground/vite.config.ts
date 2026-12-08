import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { readFileSync } from 'node:fs'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'

import { ilumeaAppVersionPlugin } from '../../packages/app-kit/src/vite/app-version-plugin'

const appKitPackage = JSON.parse(
  readFileSync(fileURLToPath(new URL('../../packages/app-kit/package.json', import.meta.url)), 'utf8'),
) as { version: string }

export default defineConfig({
  plugins: [ilumeaAppVersionPlugin({ version: appKitPackage.version }), react(), tailwindcss()],
  resolve: {
    alias: {
      '@cristian-israel/ilumea_ui': fileURLToPath(new URL('../../packages/ui/src/index.ts', import.meta.url)),
      '@cristian-israel/ilumea_app_kit': fileURLToPath(new URL('../../packages/app-kit/src/index.ts', import.meta.url)),
    },
  },
})
