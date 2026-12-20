import { defineConfig } from '@playwright/test';

export default defineConfig({
    testDir: './tests',
    testMatch: '**/*.spec.mjs',
    use: { browserName: 'chromium', viewport: { width: 1440, height: 900 }, offline: true },
    timeout: 20000,
    workers: 1,
});
