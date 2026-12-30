import { expect, test } from '@playwright/test';

test('text meets 4.5:1 contrast in both themes', async ({ page }) => {
	await page.goto('/tokens');
	const ratios = await page.locator('[data-pair]').evaluateAll((elements) => {
		const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
		const luminance = (color: string) => {
			context.fillStyle = color;
			context.fillRect(0, 0, 1, 1);
			const [r = 0, g = 0, b = 0] = [...context.getImageData(0, 0, 1, 1).data].map((byte) => {
				const value = byte / 255;
				return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
			});
			return 0.2126 * r + 0.7152 * g + 0.0722 * b;
		};
		return elements.map((element) => {
			const style = getComputedStyle(element);
			const [dark = 0, light = 0] = [luminance(style.color), luminance(style.backgroundColor)].sort(
				(a, b) => a - b
			);
			const theme = element.closest('[data-theme]')?.getAttribute('data-theme');
			return { name: `${theme}: ${element.textContent?.trim()}`, ratio: (light + 0.05) / (dark + 0.05) };
		});
	});
	expect(ratios).toHaveLength(26);
	expect(ratios.filter(({ ratio }) => ratio < 4.5)).toEqual([]);
});

test('the page follows the system theme, and data-theme overrides it', async ({ page }) => {
	const background = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
	await page.emulateMedia({ colorScheme: 'light' });
	await page.goto('/tokens');
	const light = await background();
	await page.emulateMedia({ colorScheme: 'dark' });
	const dark = await background();
	expect(dark).not.toBe(light);
	await page.evaluate(() => (document.documentElement.dataset.theme = 'light'));
	expect(await background()).toBe(light);
});

test('reduced motion turns durations off', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('/tokens');
	const duration = await page.evaluate(() =>
		getComputedStyle(document.documentElement).getPropertyValue('--ui-duration')
	);
	expect(duration).toMatch(/^0m?s$/);
});

test('the demo theme picker changes the theme', async ({ page }) => {
	await page.goto('/tokens');
	const root = page.locator('html');
	const picker = page.getByLabel('Theme');
	// Repeats until the page has hydrated and the picker responds.
	await expect(async () => {
		await picker.selectOption('system');
		await picker.selectOption('dark');
		await expect(root).toHaveAttribute('data-theme', 'dark', { timeout: 200 });
	}).toPass();
	await picker.selectOption('system');
	await expect(root).not.toHaveAttribute('data-theme');
});
