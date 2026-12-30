import { expect, test } from '@playwright/test';

test('hidden text names the button', async ({ page }) => {
	await page.goto('/visually-hidden');
	await expect(page.getByRole('button', { name: 'Close' })).toBeVisible();
});
