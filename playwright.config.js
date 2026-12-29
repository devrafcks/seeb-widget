import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests',
  testMatch: '*.e2e.js',
  fullyParallel: true,
  use: { baseURL: 'http://localhost:4181', viewport: { width: 1200, height: 800 } },
  webServer: { command: 'node tests/server.js', port: 4181, reuseExistingServer: false },
});
