import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath, URL } from 'node:url'

// Dev proxy: forward /api to the Next.js API backend on the VM.
// In production, Cloudflare Pages Functions (functions/[[path]].js) do this same-origin.
const API_TARGET = process.env.VITE_API_TARGET || 'http://sadhan.140.245.227.176.nip.io'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    proxy: {
      '/api': { target: API_TARGET, changeOrigin: true },
    },
  },
})
