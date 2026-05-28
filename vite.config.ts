import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  // Served from https://nasonov-coder.github.io/go-typing-tutor/ on GitHub Pages.
  base: '/go-typing-tutor/',
  plugins: [react()],
})
