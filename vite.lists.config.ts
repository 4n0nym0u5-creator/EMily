import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  root: 'lists',
  base: './',
  publicDir: 'public',
  plugins: [react()],
  server: {
    port: 5174,
  },
  preview: {
    port: 4174,
  },
  build: {
    outDir: '../dist-lists',
    emptyOutDir: true,
  },
})
