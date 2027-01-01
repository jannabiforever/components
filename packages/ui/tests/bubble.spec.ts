import { expect, test, type Locator } from '@playwright/test';

test.beforeEach(async ({ page }) => {
	await page.goto('/bubble');
	await page.waitForLoadState('networkidle');
});

async function box(locator: Locator) {
	const found = await locator.boundingBox();
	if (!found) throw new Error('not visible');
	return found;
}

test('a bubble hugs its text, stops at 80%, and wraps an unbroken word', async ({ page }) => {
	const section = page.getByTestId('alignment');
	const available = (await box(section)).width;
	const short = section.locator('[data-variant]', { hasText: 'Is it ready?' });
	const long = section.locator('[data-variant]', { hasText: 'nospaces' });
	expect((await box(short)).width).toBeLessThan(available / 2);
	expect((await box(long)).width).toBeLessThanOrEqual(available * 0.8 + 1);
	expect((await box(long)).height).toBeGreaterThan(50);
	expect(await long.locator('> *').evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
});

for (const dir of ['ltr', 'rtl'] as const) {
	test(`end alignment follows the ${dir} writing direction`, async ({ page }) => {
		await page.locator('html').evaluate((el, value) => el.setAttribute('dir', value), dir);
		const section = page.getByTestId('alignment');
		const outer = await box(section);
		const bubble = await box(section.locator('[data-align=end]'));
		const gap =
			dir === 'ltr' ? outer.x + outer.width - bubble.x - bubble.width : bubble.x - outer.x;
		expect(Math.abs(gap)).toBeLessThan(1);
	});
}

test('buttons and links are real, focusable elements', async ({ page }) => {
	const section = page.getByTestId('interactive');
	const button = section.getByRole('button', { name: 'Reply as outline' });
	await expect(button).toHaveAttribute('type', 'button');
	await button.focus();
	await page.keyboard.press('Enter');
	await expect(section.locator('output')).toHaveText('1');
	await expect(section.getByRole('link', { name: 'Open the thread' })).toHaveAttribute(
		'href',
		'#reply'
	);
	await expect(section.getByRole('button', { name: 'Not available' })).toBeDisabled();
});

test('reactions read as one image, or as a group of buttons', async ({ page }) => {
	const section = page.getByTestId('reactions');
	await expect(
		section.getByRole('img', { name: 'Reactions: thumbs up, fire, and 8 more' })
	).toBeVisible();
	const like = section.getByRole('group', { name: 'React' }).getByRole('button', { name: 'Like' });
	await like.click();
	await expect(like).toHaveAttribute('aria-pressed', 'true');
});

test('reactions overlap the edge they are put on', async ({ page }) => {
	const section = page.getByTestId('reactions');
	for (const [kind, edge] of [
		['summary', 'bottom'],
		['controls', 'top']
	] as const) {
		const row = section.locator(`[data-kind=${kind}]`);
		const r = await box(row);
		const b = await box(row.locator('..'));
		const line = edge === 'top' ? b.y : b.y + b.height;
		expect(r.y).toBeLessThan(line);
		expect(r.y + r.height).toBeGreaterThan(line);
	}
});

for (const colorScheme of ['light', 'dark'] as const) {
	test(`every variant's text meets 4.5:1 in the ${colorScheme} theme, hovered too`, async ({
		page
	}) => {
		await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
		// Firefox can change the theme first, and then the colours are still moving.
		await page.reload({ waitUntil: 'networkidle' });
		const failures: string[] = [];
		const buttons = page.getByTestId('interactive').getByRole('button', { name: /^Reply as/ });
		await expect(buttons).toHaveCount(7);
		for (const button of await buttons.all()) {
			for (const hovered of [false, true]) {
				if (hovered) await button.hover();
				else await page.mouse.move(0, 0);
				const ratio = await button.evaluate((element) => {
					const context = document.createElement('canvas').getContext('2d')!;
					// Paint the page first, so a see-through background is measured as it looks.
					const luminance = (...colors: string[]) => {
						for (const color of colors) {
							context.fillStyle = color;
							context.fillRect(0, 0, 1, 1);
						}
						const [r = 0, g = 0, b = 0] = [...context.getImageData(0, 0, 1, 1).data].map((byte) => {
							const value = byte / 255;
							return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
						});
						return 0.2126 * r + 0.7152 * g + 0.0722 * b;
					};
					const page = getComputedStyle(document.body).backgroundColor;
					const style = getComputedStyle(element);
					const back = luminance(page, style.backgroundColor);
					const text = luminance(page, style.backgroundColor, style.color);
					return (Math.max(back, text) + 0.05) / (Math.min(back, text) + 0.05);
				});
				if (ratio < 4.5) {
					failures.push(`${await button.textContent()}${hovered ? ' hovered' : ''}: ${ratio.toFixed(2)}`);
				}
			}
		}
		expect(failures).toEqual([]);
	});
}
