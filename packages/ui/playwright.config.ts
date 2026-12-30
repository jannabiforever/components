import { defineConfig, devices } from '@playwright/test';

const url = 'http://localhost:5198';
// Set this to use a Chromium that is already installed.
const chromiumPath = process.env.CHROMIUM_PATH;

export default defineConfig({
	testDir: 'tests',
	fullyParallel: true,
	use: { baseURL: url },
	projects: [
		{
			name: 'chromium',
			use: {
				...devices['Desktop Chrome'],
				launchOptions: chromiumPath ? { executablePath: chromiumPath } : {}
			}
		},
		{ name: 'firefox', use: devices['Desktop Firefox'] },
		{ name: 'webkit', use: devices['Desktop Safari'] }
	],
	webServer: {
		command: 'pnpm exec vite dev --port 5198 --strictPort',
		url,
		reuseExistingServer: true
	}
});
