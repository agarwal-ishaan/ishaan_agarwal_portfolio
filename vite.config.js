import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import writing from './plugins/writing.js'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), writing()],
  base: '/ishaan_agarwal_portfolio/',
})
