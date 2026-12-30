import { expect, test } from '@playwright/test';

test('a shortcut is one kbd around a kbd for each key', async ({ page }) => {
	await page.goto('/kbd');
	const group = page.getByTestId('group').first().locator('> kbd');
	await expect(group).toHaveText('Ctrl+B');
	await expect(group.locator('> kbd')).toHaveText(['Ctrl', 'B']);
});

test('a key takes the text colour of the surface it sits on', async ({ page }) => {
	await page.goto('/kbd');
	for (const surface of await page.getByTestId('filled').all()) {
		const color = await surface.evaluate((element) => getComputedStyle(element).color);
		await expect(surface.locator('kbd')).toHaveCSS('color', color);
	}
});
