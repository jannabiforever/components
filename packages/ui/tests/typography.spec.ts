import { expect, test, type Locator } from '@playwright/test';

const css = (locator: Locator, property: string) =>
	locator.evaluate((element, name) => getComputedStyle(element).getPropertyValue(name), property);

test.beforeEach(async ({ page }) => {
	await page.goto('/typography');
});

test('styles rendered HTML, with gaps only above blocks', async ({ page }) => {
	const article = page.getByTestId('article');
	const h1 = article.locator('h1');
	expect(await css(h1, 'font-size')).toBe('36px');
	expect(await css(h1, 'margin-top')).toBe('0px');
	// 1.25em of body text, not of the heading: 2 * 20px, then 0.6 * 20px.
	const h2 = article.locator('h2');
	expect(await css(h2, 'margin-top')).toBe('40px');
	expect(await css(article.locator('h2 + p'), 'margin-top')).toBe('12px');
	expect(await css(article.locator('pre'), 'margin-top')).toBe('20px');
	const below = await article.evaluate((root) =>
		[...root.querySelectorAll('*')]
			.filter((element) => !element.closest('[data-typography="exclude"] *'))
			.filter((element) => getComputedStyle(element).marginBottom !== '0px')
			.map((element) => element.tagName)
	);
	expect(below).toEqual([]);
});

test('a preset, and each control on its own, change the text', async ({ page }) => {
	const article = page.getByTestId('article');
	// Repeats until the page has hydrated and the picker responds.
	await expect(async () => {
		await page.getByLabel('Preset').selectOption('default');
		await page.getByLabel('Preset').selectOption('compact');
		await expect(article).toHaveAttribute('data-preset', 'compact', { timeout: 200 });
	}).toPass();
	expect(await css(article, 'font-size')).toBe('14px');
	expect(await css(article.locator('pre'), 'margin-top')).toBe('10.5px');

	// Without a size it follows the text around it, as in a chat bubble.
	const stream = page.getByTestId('stream');
	await stream.evaluate((element) => (element.parentElement!.style.fontSize = '13px'));
	expect(await css(stream, 'font-size')).toBe('13px');

	const custom = page.getByTestId('custom');
	expect(await css(custom, 'font-size')).toBe('20px');
	expect(await css(custom, 'line-height')).toBe('30px');
	expect(await css(custom.locator('h2'), 'margin-top')).toBe('80px');
});

test('attributes that Markdown renderers write still work', async ({ page }) => {
	const article = page.getByTestId('article');
	expect(await css(article.locator('ol'), 'list-style-type')).toBe('lower-alpha');
	expect(await css(article.locator('ul ul'), 'list-style-type')).toBe('circle');
	for (const cell of await article.locator('[align=right]').all())
		expect(await css(cell, 'text-align')).toMatch(/right$/);
});

test('excluded content keeps its own styles, also in a nested container', async ({ page }) => {
	const exclude = page.getByTestId('exclude');
	// The wrapper itself still takes the gap.
	expect(await css(exclude, 'margin-top')).toBe('20px');
	expect(await css(exclude.locator('.card > p'), 'margin-bottom')).toBe('16px');
	expect(await css(exclude.locator('a'), 'font-weight')).toBe('400');
	expect(await css(exclude.locator('[data-typography=root] p'), 'margin-bottom')).toBe('16px');
});

test('a class of the app wins', async ({ page }) => {
	expect(await css(page.locator('.own'), 'margin-top')).toBe('3px');
});

test('a wide table scrolls inside its named area, by keyboard too', async ({ page }) => {
	const scroll = page.getByRole('region', { name: 'Tax by month' });
	await scroll.focus();
	// Repeats, because WebKit ignores arrow keys for a moment after the page loads.
	await expect(async () => {
		await page.keyboard.press('ArrowRight');
		expect(await scroll.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0);
	}).toPass();
	expect(
		await page.evaluate(() => document.documentElement.scrollWidth <= document.body.clientWidth)
	).toBe(true);
});

test('right-to-left text mirrors quotes and lists', async ({ page }) => {
	const rtl = page.getByTestId('rtl');
	expect(await css(rtl.locator('blockquote'), 'border-right-width')).toBe('2px');
	expect(await css(rtl.locator('blockquote'), 'border-left-width')).toBe('0px');
	expect(await css(rtl.locator('ul'), 'padding-right')).toBe('26px');
});

test('a new block never moves or restyles the ones before it', async ({ page }) => {
	const stream = page.getByTestId('stream');
	const button = page.getByRole('button', { name: 'Next block' });
	const snapshot = () =>
		stream.evaluate((root) => {
			const top = root.getBoundingClientRect().top;
			return [...root.querySelectorAll('*')].map((element) => {
				const box = element.getBoundingClientRect();
				const style = getComputedStyle(element);
				// Rounded, because Firefox positions differ by a hundred-thousandth of a pixel.
				const [y, height] = [box.top - top, box.height].map((length) => length.toFixed(1));
				return [element.tagName, y, height, style.margin, style.borderWidth].join();
			});
		});
	let before = await snapshot();
	for (let step = 0; step < 5; step++) {
		// Repeats only until the page has hydrated and the button responds.
		await expect(async () => {
			if ((await snapshot()).length === before.length) await button.click({ timeout: 200 });
			expect((await snapshot()).length).toBeGreaterThan(before.length);
		}).toPass();
		const after = await snapshot();
		expect(after.slice(0, before.length)).toEqual(before);
		before = after;
	}
	await expect(button).toBeDisabled();
});
