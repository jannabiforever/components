import { expect, test, type Page } from '@playwright/test';

const main = (page: Page) => page.getByRole('navigation', { name: 'Main', exact: true });
const trigger = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const link = (page: Page, name: string) => page.getByRole('link', { name });
const panel = (page: Page) => page.locator(':popover-open');

/** Adding 0 turns -0 into 0, which `toBe` tells apart. */
const whole = (pixels: number) => Math.round(pixels) + 0;

test.beforeEach(async ({ page }) => {
	await page.goto('/navigation-menu', { waitUntil: 'networkidle' });
});

test('opens under its trigger on hover, and moves on to the next', async ({ page }) => {
	const placed = async (name: string) => {
		const [from, to] = [await trigger(page, name).boundingBox(), await panel(page).boundingBox()];
		return from && to && [to.x - from.x, to.y - (from.y + from.height)].map(whole);
	};
	await trigger(page, 'Getting started').hover();
	await expect(link(page, 'Theming')).toBeVisible();
	await expect.poll(() => placed('Getting started')).toEqual([0, 6]);
	await trigger(page, 'Components').hover();
	await expect(link(page, 'Tooltip')).toBeVisible();
	await expect(panel(page)).toHaveCount(1);
	await expect.poll(() => placed('Components')).toEqual([0, 6]);
	await page.mouse.move(900, 700);
	await expect(panel(page)).toHaveCount(0);
});

test('choosing a link closes the panel and marks the page', async ({ page }) => {
	await expect(link(page, 'Docs')).toHaveAttribute('aria-current', 'page');
	await trigger(page, 'Components').click();
	await link(page, 'Tabs').click();
	await expect(page).toHaveURL(/at=tabs/);
	await expect(panel(page)).toHaveCount(0);
	await expect(link(page, 'Docs')).not.toHaveAttribute('aria-current');
	await trigger(page, 'Components').press('ArrowDown');
	await expect(link(page, 'Tabs')).toHaveAttribute('aria-current', 'page');
	await expect(link(page, 'Alert Dialog')).toBeFocused();
	await page.keyboard.press('Escape');
	await expect(trigger(page, 'Components')).toBeFocused();
});

test('the bar wraps and the panel fits on a narrow screen', async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 480 });
	const box = (await main(page).boundingBox())!;
	expect(box.x + box.width).toBeLessThanOrEqual(320);
	expect(box.height).toBeGreaterThan(60);
	await trigger(page, 'Components').click();
	const fits = async () => {
		const box = await panel(page).boundingBox();
		return !!box && box.x >= 8 && box.x + box.width <= 312 && box.y + box.height <= 472;
	};
	await expect.poll(fits).toBe(true);
	expect(
		await panel(page).evaluate((node) => [
			node.scrollWidth > node.clientWidth,
			node.scrollHeight > node.clientHeight
		])
	).toEqual([false, true]);
	await link(page, 'Tooltip').click();
	await expect(page).toHaveURL(/at=tooltip/);
	expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test('from right to left, the panel starts at the right edge', async ({ page }) => {
	await trigger(page, 'المنتجات').click();
	const difference = async () => {
		const [from, to] = [
			await trigger(page, 'المنتجات').boundingBox(),
			await panel(page).boundingBox()
		];
		return from && to && whole(from.x + from.width - (to.x + to.width));
	};
	await expect.poll(difference).toBe(0);
});

test('nothing moves with reduced motion', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await trigger(page, 'Products').click();
	expect(await panel(page).evaluate((node) => getComputedStyle(node).animationDuration)).toBe('0s');
	const chevron = trigger(page, 'Products').locator('svg');
	expect(await chevron.evaluate((node) => getComputedStyle(node).transitionDuration)).toBe('0s');
});

test('forced colours still show what is open and current', async ({ page, browserName }) => {
	test.skip(browserName === 'webkit', 'Playwright cannot force colours in WebKit');
	await page.emulateMedia({ forcedColors: 'active' });
	const outline = (name: 'Docs' | 'Products') =>
		(name === 'Docs' ? link(page, name) : trigger(page, name)).evaluate(
			(node) => getComputedStyle(node).outlineStyle
		);
	expect(await outline('Docs')).toBe('solid');
	expect(await outline('Products')).toBe('none');
	await trigger(page, 'Products').click();
	expect(await outline('Products')).toBe('solid');
});
