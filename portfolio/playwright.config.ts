import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'dot' : 'list',
  // Runtime vars (DEPLOY_ENV, TURNSTILE_SECRET_KEY, etc.) for the on-demand /api/contact route
  // come from .dev.vars (see .dev.vars.example) — Wrangler/Miniflare's preview server reads
  // that file the same way `wrangler dev` does, so there's nothing to pass here.
  webServer: {
    command: 'npm run build && npm run preview -- --port 4323',
    port: 4323,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
  use: {
    baseURL: 'http://localhost:4323',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
