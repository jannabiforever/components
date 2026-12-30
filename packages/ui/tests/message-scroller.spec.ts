import { expect, test, type Page } from '@playwright/test';

const viewport = (page: Page) => page.getByRole('region', { name: 'Messages' });
const latest = (page: Page) => page.locator('[data-edge="end"]');
const left = (page: Page) =>
	viewport(page).evaluate((node) => node.scrollHeight - node.clientHeight - node.scrollTop);

test.beforeEach(async ({ page }) => {
	await page.goto('/message-scroller', { waitUntil: 'networkidle' });
	await expect(viewport(page)).toBeVisible();
});

test('scrolls inside its parent', async ({ page }) => {
	const box = await viewport(page).boundingBox();
	// Firefox reports a tiny fraction more than the 28rem of the parent.
	expect(box?.height).toBeCloseTo(448, 1);
	expect(await viewport(page).evaluate((node) => node.scrollHeight > node.clientHeight)).toBe(true);
});

test('follows a reply until the reader scrolls up, and the button resumes it', async ({ page }) => {
	await page.getByRole('button', { name: 'Send' }).click();
	const question = page.locator('[data-scroll-anchor]').last();
	const top = async () =>
		((await question.boundingBox())?.y ?? 0) - ((await viewport(page).boundingBox())?.y ?? 0);
	expect(await top()).toBeCloseTo(64, 0);

	// The reply fills the view, and the question leaves at the top.
	await expect.poll(top).toBeLessThan(0);
	await expect(latest(page)).toHaveCSS('opacity', '0');

	await viewport(page).hover();
	await page.mouse.wheel(0, -200);
	await expect(latest(page)).toHaveCSS('opacity', '1');
	await latest(page).click();
	await expect(latest(page)).toHaveCSS('opacity', '0');
	await expect.poll(() => left(page)).toBeLessThanOrEqual(2);
});

test('the button is out of reach while hidden', async ({ page }) => {
	await expect(latest(page)).toHaveJSProperty('inert', true);
	await viewport(page).focus();
	await page.keyboard.press('Tab');
	await expect(latest(page)).not.toBeFocused();

	await viewport(page).focus();
	await page.keyboard.press('Home');
	await expect(latest(page)).toHaveJSProperty('inert', false);
	await page.keyboard.press('Tab');
	await expect(latest(page)).toBeFocused();
});

test('shows the messages without scripts', async ({ browser }) => {
	const page = await browser.newPage({ javaScriptEnabled: false });
	await page.goto('/message-scroller');
	await expect(viewport(page)).toBeVisible();
	await page.close();
});
