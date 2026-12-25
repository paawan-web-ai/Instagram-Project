import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'https://instagram-project-4i59.onrender.com',
        changeOrigin: true,
        secure: true,
      },
    },
  },
})

/*
  Add the same /api rewrite in the Vercel project settings:
  Source: /api/:path*
  Destination: https://instagram-project-4i59.onrender.com/api/:path*
*/
