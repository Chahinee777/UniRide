import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vitest/config'
import { fileURLToPath, URL } from 'node:url'

// Dev/preview proxy: the browser calls /api/* on the Vite origin and Vite forwards
// to the API Gateway, so the gateway needs no CORS configuration.
const proxy = {
  '/api': { target: process.env.GATEWAY_URL ?? 'http://localhost:8080', changeOrigin: true },
}

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  server: { port: 5173, proxy },
  preview: { port: 5173, proxy },
  // The Liquid Glass components are copied from a library: they are left out of the coverage.
  test: {
    include: ['src/**/*.test.{ts,tsx}'],
    coverage: { include: ['src/**/*.{ts,tsx}'], exclude: ['src/components/liquid-glass/**', 'src/**/*.test.*'], reporter: ['text-summary', 'lcov'] },
  },
})
