import { fileURLToPath } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '#stress-scope': fileURLToPath(new URL(process.env.ADHD_REVIEW_KNOWLEDGE === '1'
        ? './knowledge/candidates/03h.ts'
        : './knowledge/candidates/none.ts', import.meta.url)),
      '~': fileURLToPath(new URL('./app', import.meta.url)),
      '#home-example': fileURLToPath(new URL('./app/components/home/LibraryExample.vue', import.meta.url)),
    },
  },
  test: {
    environment: 'happy-dom',
    setupFiles: ['./tests/setup.ts'],
    include: ['tests/**/*.spec.{ts,mjs}'],
    exclude: ['tests/e2e/**'],
    // The repository's contract fixtures are intentionally large. A single
    // worker avoids duplicate knowledge bundles exhausting constrained CI/dev hosts.
    minWorkers: 1,
    maxWorkers: 1,
  },
})
