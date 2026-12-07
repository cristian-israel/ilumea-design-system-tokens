import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import dts from 'vite-plugin-dts'

export default defineConfig({
  plugins: [react(), dts({ tsconfigPath: './tsconfig.json', rollupTypes: true })],
  build: {
    lib: {
      entry: {
        index: resolve(__dirname, 'src/index.ts'),
        vite: resolve(__dirname, 'src/vite/app-version-plugin.ts'),
      },
      formats: ['es'],
      fileName: (_format, entryName) => `${entryName}.js`,
    },
    rollupOptions: {
      external: [
        /^node:/,
        'vite',
        'react',
        'react-dom',
        'react/jsx-runtime',
        'react-router',
        '@cristian-israel/ilumea_ui',
        '@tanstack/react-table',
        'lucide-react',
        'clsx',
        'tailwind-merge',
      ],
    },
  },
})
