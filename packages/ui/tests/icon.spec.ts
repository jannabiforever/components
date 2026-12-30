import { expect, test } from '@playwright/test';

test('an icon is hidden from assistive technology unless it has a label', async ({ page }) => {
	await page.goto('/icon');
	await expect(page.getByRole('img')).toHaveCount(1);
	await expect(page.getByRole('img', { name: 'Square' })).toBeVisible();
});
