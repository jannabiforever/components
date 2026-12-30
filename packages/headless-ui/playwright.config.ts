import { defineConfig, devices } from '@playwright/test';

const url = 'http://localhost:5199';

export default defineConfig({
	testDir: 'tests',
	// The only snapshot is RULES.md, which is meant to be read.
	snapshotPathTemplate: '{arg}{ext}',
	fullyParallel: true,
	use: { baseURL: url },
	projects: [
		{ name: 'chromium', use: devices['Desktop Chrome'] },
		{ name: 'firefox', use: devices['Desktop Firefox'] },
		{ name: 'webkit', use: devices['Desktop Safari'] }
	],
	webServer: {
		command: 'pnpm exec vite dev --port 5199 --strictPort',
		url,
		reuseExistingServer: true
	}
});
