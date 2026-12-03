import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const BACKEND_URL = process.env.BACKEND_URL ?? 'http://localhost:8080'

const proxy = {
  '/api': { target: BACKEND_URL, changeOrigin: true },
  '/oauth2': { target: BACKEND_URL, changeOrigin: true },
  '/login/oauth2': { target: BACKEND_URL, changeOrigin: true },
}

export default defineConfig({
  // JSX, TypeScript and React Compiler all run natively (Oxc, written in Rust), without Babel
  plugins: [react({ compiler: true })],
  server: { proxy },
  preview: { proxy },
})
