import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: 'http://internal-host.example.com',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: {
    command: 'npx concurrently "npm run dev" "npx cross-env AZURITE_SKIP_API_VERSION_CHECK=true npx azurite --silent --location azurite --debug azurite/debug.log --skipApiVersionCheck"',
    url: 'http://internal-host.example.com',
    reuseExistingServer: !process.env.CI,
    timeout: 120 * 1000,
  },
});
