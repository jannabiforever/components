import { expect, test, type Page } from '@playwright/test';

const chart = (page: Page, name: string) => {
	const root = page.getByRole('figure', { name, exact: true });
	return { root, cursor: root.getByRole('slider'), tooltip: root.locator('.tooltip') };
};
const bars = (page: Page) => chart(page, 'Visits by device');

test.beforeEach(async ({ page }) => {
	await page.goto('/chart');
	// The drawing takes the real width only once the page has hydrated.
	await expect(async () => {
		const box = await bars(page).root.locator('.plot').boundingBox();
		await expect(bars(page).root.locator('svg')).toHaveAttribute('viewBox', `0 0 ${Math.round(box!.width)} 240`, { timeout: 200 });
	}).toPass();
});

test('arrow keys read every point, and stop at the ends', async ({ page }) => {
	const { cursor, tooltip } = bars(page);
	await cursor.focus();
	await expect(cursor).toHaveAttribute('aria-valuetext', 'Jan: Desktop 186, Mobile 80');
	await expect(tooltip).toContainText('Jan');
	await page.keyboard.press('ArrowRight');
	await expect(cursor).toHaveAttribute('aria-valuetext', 'Feb: Desktop 305, Mobile 200');
	await expect(cursor).toHaveAttribute('aria-valuenow', '2');
	await expect(tooltip).toContainText('305');
	await page.keyboard.press('End');
	await page.keyboard.press('ArrowRight');
	await expect(tooltip).toContainText('Jun');
	await page.keyboard.press('Home');
	await expect(tooltip).toContainText('Jan');
	await cursor.blur();
	await expect(tooltip).toHaveCount(0);
});

test('up and down move through horizontal bars', async ({ page }) => {
	const { cursor } = chart(page, 'Visitors by browser');
	await expect(cursor).toHaveAttribute('aria-orientation', 'vertical');
	await cursor.focus();
	await page.keyboard.press('ArrowDown');
	await expect(cursor).toHaveAttribute('aria-valuetext', 'Safari: Visitors 200');
	await page.keyboard.press('ArrowRight');
	await expect(cursor).toHaveAttribute('aria-valuetext', 'Safari: Visitors 200');
});

test('the mouse shows the nearest point, and leaving hides it', async ({ page }) => {
	const { cursor, tooltip } = bars(page);
	const box = (await cursor.boundingBox())!;
	await cursor.hover({ position: { x: box.width - 5, y: 50 } });
	await expect(tooltip).toContainText('Jun');
	// It opens towards the middle, inside the chart.
	const tip = (await tooltip.boundingBox())!;
	expect(tip.x).toBeGreaterThanOrEqual(box.x);
	expect(tip.x + tip.width).toBeLessThanOrEqual(box.x + box.width);
	await page.getByRole('heading', { name: 'Chart' }).hover();
	await expect(tooltip).toHaveCount(0);
});

test('the pointer passing by does not end keyboard reading', async ({ page }) => {
	const { cursor, tooltip } = chart(page, 'Share of visitors by browser');
	await cursor.focus();
	await page.keyboard.press('ArrowRight');
	// A corner is inside the element, but on no slice.
	await cursor.hover({ position: { x: 3, y: 3 } });
	await expect(tooltip).toContainText('Safari');
});

test('Escape stays in the chart, unless the app says otherwise', async ({ page }) => {
	const { cursor, tooltip } = bars(page);
	const outside = page.getByLabel('Escapes seen outside');
	await cursor.focus();
	await page.keyboard.press('Escape');
	await expect(tooltip).toHaveCount(0);
	await expect(outside).toHaveText('0');
	// Nothing left to clear, so it goes through.
	await page.keyboard.press('Escape');
	await expect(outside).toHaveText('1');

	await page.getByRole('combobox', { name: 'Escape' }).selectOption('cursor-and-outside');
	// Focus never left the chart. An arrow key brings the last point back.
	await page.keyboard.press('ArrowRight');
	await expect(tooltip).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(tooltip).toHaveCount(0);
	await expect(outside).toHaveText('2');
});

test('missing values are gaps, joined, or zero', async ({ page }) => {
	const { root, cursor } = chart(page, 'Temperature by day');
	const lines = root.locator('path.line');
	// Indoor: 21 22 - 20 - 21 23. Outdoor: 4 -2 -6 - 3 7 9.
	await expect(lines).toHaveCount(5);
	await expect(root.locator('circle')).toHaveCount(1);
	await page.getByLabel('Missing values').selectOption('connect');
	await expect(lines).toHaveCount(2);
	await expect(root.locator('circle')).toHaveCount(0);
	await page.getByLabel('Missing values').selectOption('zero');
	await expect(lines).toHaveCount(2);
	// However it is drawn, the reading says there is no value.
	await cursor.focus();
	await page.keyboard.press('ArrowRight');
	await page.keyboard.press('ArrowRight');
	await expect(cursor).toHaveAttribute('aria-valuetext', 'Day 3: Indoor –, Outdoor -6°');
});

test('stacking changes the axis', async ({ page }) => {
	const { root } = bars(page);
	const top = root.locator('svg text').filter({ hasText: /^(400|600|100%)$/ });
	await expect(top).toHaveText('400');
	await page.getByLabel('Stack').selectOption('stacked');
	await expect(top).toHaveText(['400', '600']);
	await page.getByLabel('Stack').selectOption('percent');
	await expect(top).toHaveText('100%');
});

test('every value is in a table', async ({ page }) => {
	const { root } = bars(page);
	await root.getByText('Data table').click();
	const rows = root.getByRole('row');
	await expect(rows).toHaveCount(7);
	await expect(rows.first()).toHaveText(/Month\s*Desktop\s*Mobile/);
	await expect(root.getByRole('row', { name: 'Apr' })).toHaveText(/Apr\s*73\s*190/);
	// Hidden from view in the other charts, but there for screen readers.
	await expect(chart(page, 'Visitors by browser').root.getByRole('cell', { name: '275' })).toBeAttached();
});

test('fewer rows, down to none', async ({ page }) => {
	const { root, cursor, tooltip } = bars(page);
	const months = page.getByLabel('Months');
	await cursor.hover({ position: { x: 300, y: 50 } });
	await months.fill('1');
	await expect(tooltip).toHaveCount(0);
	await expect(cursor).toHaveAttribute('aria-valuemax', '1');
	await cursor.focus();
	await expect(tooltip).toContainText('Jan');
	await months.fill('0');
	await expect(cursor).toHaveCount(0);
	await expect(root).toContainText('No visits yet');
	await months.fill('6');
	await expect(cursor).toHaveAttribute('aria-valuemax', '6');
});

test('no chart is wider than a phone', async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 700 });
	await expect
		.poll(() => page.evaluate(() => document.documentElement.scrollWidth))
		.toBeLessThanOrEqual(320);
});

test('left and right keep their meaning in right-to-left pages', async ({ page }) => {
	await page.evaluate(() => (document.documentElement.dir = 'rtl'));
	const { cursor, tooltip } = bars(page);
	await cursor.focus();
	const start = (await tooltip.boundingBox())!.x;
	await page.keyboard.press('ArrowRight');
	await expect(tooltip).toContainText('Feb');
	expect((await tooltip.boundingBox())!.x).toBeGreaterThan(start);
});

test('a tapped value stays after the finger lifts, until a tap elsewhere', async ({ browser, browserName, baseURL }) => {
	test.skip(browserName !== 'chromium', 'touch input is only tested in Chromium');
	const context = await browser.newContext({ hasTouch: true, baseURL: baseURL! });
	const page = await context.newPage();
	await page.goto('/chart');
	const { cursor, tooltip } = bars(page);
	await expect(async () => {
		await cursor.tap({ position: { x: 100, y: 100 } });
		await expect(tooltip).toBeVisible({ timeout: 200 });
	}).toPass();
	await page.getByRole('heading', { name: 'Chart' }).tap();
	await expect(tooltip).toHaveCount(0);
	await context.close();
});
