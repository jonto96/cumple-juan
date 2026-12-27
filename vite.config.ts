import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// GitHub Pages project site: https://jonto96.github.io/cumple-juan/
export default defineConfig({
  plugins: [react()],
  base: '/cumple-juan/',
})
