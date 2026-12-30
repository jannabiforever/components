import { expect, test, type Locator } from '@playwright/test';

/** Text contrast against the badge's own background, or the section's when it has none. */
const contrast = (badge: Locator) =>
	badge.evaluate((element) => {
		const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
		const surface = getComputedStyle(element.closest('section')!).backgroundColor;
		const luminance = (color: string) => {
			context.fillStyle = surface;
			context.fillRect(0, 0, 1, 1);
			context.fillStyle = color;
			context.fillRect(0, 0, 1, 1);
			const [r = 0, g = 0, b = 0] = [...context.getImageData(0, 0, 1, 1).data].map((byte) => {
				const value = byte / 255;
				return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
			});
			return 0.2126 * r + 0.7152 * g + 0.0722 * b;
		};
		const style = getComputedStyle(element);
		const [dark = 0, light = 0] = [luminance(style.color), luminance(style.backgroundColor)].sort(
			(a, b) => a - b
		);
		return (light + 0.05) / (dark + 0.05);
	});

test.beforeEach(async ({ page }) => {
	// Colours change at once, so a hover colour can be read straight away.
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('/badge');
});

test('every badge meets 4.5:1 contrast, also while a link is hovered', async ({ page }) => {
	const badges = await page.locator('section p > *').all();
	expect(badges).toHaveLength(28);
	for (const badge of badges) {
		const name = await badge.innerText();
		expect(await contrast(badge), name).toBeGreaterThanOrEqual(4.5);
		await badge.hover();
		expect(await contrast(badge), `${name}, hovered`).toBeGreaterThanOrEqual(4.5);
	}
});

test('only a link reacts to hover', async ({ page }) => {
	const background = (badge: Locator) =>
		badge.evaluate((element) => getComputedStyle(element).backgroundColor);
	const plain = page.locator('span[data-variant="secondary"]').first();
	const link = page.getByRole('link', { name: 'secondary' }).first();
	const before = await background(plain);
	expect(await background(link)).toBe(before);
	await plain.hover();
	expect(await background(plain)).toBe(before);
	await link.hover();
	expect(await background(link)).not.toBe(before);
});

test('a badge link shows a focus ring and goes to its address', async ({ page }) => {
	const link = page.getByRole('link', { name: 'outline' }).first();
	// A key press first, so the browser treats the focus as coming from the keyboard.
	await page.keyboard.press('Shift');
	await link.focus();
	await expect(link).toHaveCSS('outline-style', 'solid');
	await page.keyboard.press('Enter');
	await expect(page).toHaveURL(/#outline$/);
});
