import { expect, test, type Page } from '@playwright/test';

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const sheets = (page: Page) => page.locator('dialog[open][data-sheet="right"]');

test.beforeEach(async ({ page }) => {
	await page.goto('/sheet', { waitUntil: 'networkidle' });
	await button(page, 'open').click();
	await expect(page.getByRole('dialog', { name: 'a.txt' })).toBeVisible();
});

test('gives a result, and focus goes back', async ({ page }) => {
	await button(page, 'save').click();
	await expect(sheets(page)).toHaveCount(0);
	await expect(page.locator('#log')).toHaveText('saved');
	await expect(button(page, 'open')).toBeFocused();
});

test('a click outside dismisses it', async ({ page }) => {
	await page.mouse.click(20, 20);
	await expect(sheets(page)).toHaveCount(0);
	await expect(page.locator('#log')).toHaveText('undefined');
});

test('a click outside leaves it when asked to, even if asked while it is open', async ({ page }) => {
	await button(page, 'make it stay').click();
	await page.mouse.click(20, 20);
	await page.waitForTimeout(100);
	await expect(sheets(page)).toHaveCount(1);
	await page.keyboard.press('Escape');
	await expect(sheets(page)).toHaveCount(0);
});

test('selecting text past the edge does not close it', async ({ page }) => {
	const text = (await page.getByText('Some text').boundingBox())!;
	await page.mouse.move(text.x + 60, text.y + 5);
	await page.mouse.down();
	await page.mouse.move(20, 20, { steps: 5 });
	await page.mouse.up();
	await page.waitForTimeout(100);
	await expect(sheets(page)).toHaveCount(1);
});

test('Escape and a click outside close only the top one', async ({ page }) => {
	for (const close of [() => page.keyboard.press('Escape'), () => page.mouse.click(20, 20)]) {
		await button(page, 'open nested').click();
		await expect(sheets(page)).toHaveCount(2);
		await close();
		await expect(sheets(page)).toHaveCount(1);
		await expect(button(page, 'open nested')).toBeFocused();
	}
});
