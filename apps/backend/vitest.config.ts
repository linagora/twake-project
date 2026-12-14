import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    globalSetup: ['./src/testing/postgres.ts'],
    hookTimeout: 60_000,
    ...(process.env.CI ? {} : { maxWorkers: 2 }),
    // Node parses the exports of drizzle-orm's package.json, 290 kB of them,
    // for each of its modules it loads: 0.7 s per test file. Vite reads the
    // file once for all of them.
    server: { deps: { inline: ['drizzle-orm'] } }
  }
})
