import { defineConfig, devices } from '@playwright/test';

const url = 'http://localhost:5199';

export default defineConfig({
	testDir: 'tests',
	fullyParallel: true,
	use: { baseURL: url },
	projects: [{ name: 'chromium', use: devices['Desktop Chrome'] }],
	webServer: {
		command: 'pnpm exec vite dev --port 5199 --strictPort',
		url,
		reuseExistingServer: true
	}
});
