import { expect, test, type Locator, type Page } from '@playwright/test';

test.beforeEach(({ page }) => page.goto('/progress', { waitUntil: 'networkidle' }));

const bar = (page: Page, name: string) => page.getByRole('progressbar', { name });

/** Where the fill sits, in percent of the track, from the left. */
const fill = (progress: Locator) =>
	progress.evaluate((track) => {
		const outer = track.getBoundingClientRect();
		const inner = track.firstElementChild!.getBoundingClientRect();
		// Adding 0 turns -0 into 0, which toEqual tells apart.
		const percent = (x: number) => Math.round(((x - outer.left) / outer.width) * 100) + 0;
		return { left: percent(inner.left), right: percent(inner.right) };
	});

/** The same, at a chosen moment of the running animation. */
const fillAt = async (progress: Locator, ms: number) => {
	await progress.evaluate((track, time) => {
		const [animation] = track.firstElementChild!.getAnimations();
		animation!.pause();
		animation!.currentTime = time;
	}, ms);
	return fill(progress);
};

test('a known amount is announced and drawn, and follows its value', async ({ page }) => {
	const upload = bar(page, 'Uploading photos');
	await expect(upload).toHaveAttribute('aria-valuenow', '40');
	expect(await fill(upload)).toEqual({ left: 0, right: 40 });

	await page.getByLabel('Percent').fill('75');
	await expect(upload).toHaveAttribute('aria-valuenow', '75');
	await expect.poll(() => fill(upload)).toEqual({ left: 0, right: 75 });
});

test('a bar switches between known and unknown', async ({ page }) => {
	const upload = bar(page, 'Uploading photos');
	const known = page.getByLabel('Amount is known');

	await known.uncheck();
	await expect(upload).not.toHaveAttribute('aria-valuenow');
	await expect(upload).toHaveAttribute('data-state', 'indeterminate');

	await known.check();
	await expect(upload).toHaveAttribute('aria-valuenow', '40');
	await expect.poll(() => fill(upload)).toEqual({ left: 0, right: 40 });
});

test('a value outside the range counts as the nearest end, and NaN as 0', async ({ page }) => {
	for (const [name, percent] of [['Below', 0], ['Above', 100], ['Not a number', 0]] as const) {
		await expect(bar(page, name)).toHaveAttribute('aria-valuenow', `${percent}`);
		expect(await fill(bar(page, name))).toEqual({ left: 0, right: percent });
	}
});

test('words replace the percentage', async ({ page }) => {
	await expect(bar(page, 'Copying')).toHaveAttribute('aria-valuetext', '3 of 5 files');
});

test('the strip crosses the whole track, from the inline start', async ({ page }) => {
	const ltr = bar(page, 'Connecting');
	expect(await fillAt(ltr, 0)).toEqual({ left: -40, right: 0 });
	expect(await fillAt(ltr, 750)).toEqual({ left: 30, right: 70 });
	expect((await fillAt(ltr, 1499)).left).toBe(100);

	const rtl = bar(page, 'اتصال');
	expect((await fillAt(rtl, 1)).left).toBe(100);
	expect((await fillAt(rtl, 1499)).right).toBe(0);
});

test('a known amount grows from the right in right-to-left text', async ({ page }) => {
	expect(await fill(bar(page, 'تحميل'))).toEqual({ left: 60, right: 100 });
});

test('reduced motion holds the strip still, away from both ends', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	for (const name of ['Connecting', 'اتصال']) {
		const progress = bar(page, name);
		expect(await progress.evaluate((track) => track.firstElementChild!.getAnimations().length)).toBe(0);
		expect(await fill(progress)).toEqual({ left: 30, right: 70 });
	}
});

test('the fill and the track stay visible in forced colours mode', async ({ page }) => {
	await page.emulateMedia({ forcedColors: 'active' });
	const colours = await bar(page, 'Uploading photos').evaluate((track) => ({
		fill: getComputedStyle(track.firstElementChild!).backgroundColor,
		edge: getComputedStyle(track).borderTopColor,
		edgeWidth: getComputedStyle(track).borderTopWidth,
		page: getComputedStyle(document.body).backgroundColor
	}));
	expect(colours.fill).not.toBe(colours.page);
	expect(colours.edge).not.toBe(colours.page);
	expect(colours.edgeWidth).toBe('1px');
});
