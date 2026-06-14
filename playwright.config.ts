import { defineConfig, devices } from '@playwright/test'

/**
 * E2E config. Not part of `pnpm check` (which is typecheck + lint + unit +
 * build); run explicitly with `pnpm test:e2e`. Boots the Vite dev server.
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'pnpm dev',
    url: 'http://localhost:5173',
    reuseExistingServer: !process.env.CI,
  },
})
