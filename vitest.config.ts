import { defineConfig } from 'vitest/config'
import { fileURLToPath, URL } from 'node:url'
import { seedHash } from './scripts/vite-seed-hash'

export default defineConfig({
  plugins: [seedHash()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    include: ['tests/unit/**/*.test.ts', 'tests/db/**/*.test.ts', 'src/**/*.test.{ts,tsx}'],
    environment: 'node',
    testTimeout: 60_000,
    hookTimeout: 120_000,
  },
})
