import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base = '/toplivo-radar/' для GitHub Pages (project site), '/' для локальной разработки
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/toplivo-radar/' : '/',
  plugins: [react()],
  server: {
    port: 5173,
    host: true,
  },
}))
