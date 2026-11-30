import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig } from 'vite'

const BACKEND_URL = process.env.BACKEND_URL ?? 'http://localhost:8080'

const proxy = {
  '/api': { target: BACKEND_URL, changeOrigin: true },
  '/oauth2': { target: BACKEND_URL, changeOrigin: true },
  '/login/oauth2': { target: BACKEND_URL, changeOrigin: true },
}

export default defineConfig({
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] })
  ],
  server: { proxy },
  preview: { proxy },
})
