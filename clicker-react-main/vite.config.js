import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: '/React/clicker-react-main/',
  server: { port: 5173, open: false },
})
