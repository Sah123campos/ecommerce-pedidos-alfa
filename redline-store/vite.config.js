import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: '/ecommerce-pedidos-alfa/',
  server: {
    proxy: { '/ecommerce-pedidos-alfa/api': 'http://127.0.0.1:3001' },
  },
})
