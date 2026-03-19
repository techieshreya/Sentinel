import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/telemetry': {
        target: 'http://localhost:3002',
        ws: true,
      },
      '/refund': {
        target: 'http://localhost:3002',
      },
      '/health': {
        target: 'http://localhost:3002',
      },
    },
  },
})