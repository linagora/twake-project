import { fileURLToPath } from 'node:url'

import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) }
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/testing/setupTests.ts'],
    css: false,
    testTimeout: 15_000,
    restoreMocks: true,
    ...(process.env.CI ? {} : { maxWorkers: 2 }),
    server: { deps: { inline: [/@linagora\//] } }
  }
})
