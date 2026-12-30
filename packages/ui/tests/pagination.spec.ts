import { expect, test, type Page } from '@playwright/test';

test.beforeEach(async ({ page }) => {
	await page.goto('/pagination', { waitUntil: 'networkidle' });
});

const orders = (page: Page) => page.getByRole('navigation', { name: 'Orders', exact: true });
const articles = (page: Page) => page.getByRole('navigation', { name: 'Articles', exact: true });

test('buttons change the page and mark the current one', async ({ page }) => {
	const nav = orders(page);
	const current = nav.locator('[aria-current="page"]');
	await expect(current).toHaveText('1');
	await nav.getByRole('button', { name: '5', exact: true }).click();
	await expect(current).toHaveText('5');
	await nav.getByRole('button', { name: 'Next' }).click();
	await expect(current).toHaveText('6');
	await nav.getByRole('button', { name: 'Previous' }).click();
	await expect(current).toHaveText('5');
	await expect(current).toHaveCount(1);
	await expect(page.getByText('3 changes')).toBeVisible();
});

test('the current page and a disabled end report no change', async ({ page }) => {
	const nav = orders(page);
	await nav.getByRole('button', { name: '1', exact: true }).click();
	const previous = nav.getByRole('button', { name: 'Previous' });
	await expect(previous).toBeDisabled();
	await previous.click({ force: true });
	await previous.press('Enter');
	await expect(page.getByText('0 changes')).toBeVisible();
});

test('focus stays on next up to the last page, and works backwards from there', async ({
	page,
	browserName
}) => {
	const nav = orders(page);
	const next = nav.getByRole('button', { name: 'Next' });
	await next.focus();
	for (let i = 2; i <= 10; i++) {
		await page.keyboard.press('Enter');
		await expect(nav.locator('[aria-current="page"]')).toHaveText(String(i));
		await expect(next).toBeFocused();
	}
	await expect(next).toBeDisabled();
	await page.keyboard.press('Enter');
	await expect(page.getByText('9 changes')).toBeVisible();
	// Safari only reaches buttons with Option held, unless a setting is changed.
	await page.keyboard.press(browserName === 'webkit' ? 'Alt+Shift+Tab' : 'Shift+Tab');
	await expect(nav.getByRole('button', { name: '10', exact: true })).toBeFocused();
});

test('focus stays on a chosen number while the numbers around it change', async ({ page }) => {
	const nav = orders(page);
	const numbers = nav.locator('.ui-pagination-number');
	for (let from = 1; from <= 10; from++) {
		await page.getByLabel('Page').fill(String(from));
		await expect(nav.locator('[aria-current="page"]')).toHaveText(String(from));
		for (const to of await numbers.allTextContents()) {
			await page.getByLabel('Page').fill(String(from));
			const target = nav.getByRole('button', { name: to.trim(), exact: true });
			await target.focus();
			await page.keyboard.press('Enter');
			await expect(target).toHaveAttribute('aria-current', 'page');
			await expect(target).toBeFocused();
		}
	}
});

test('shows nothing without pages, and no current page when it is out of range', async ({ page }) => {
	const nav = orders(page);
	await page.getByLabel('Page').fill('99');
	await expect(nav.locator('[aria-current]')).toHaveCount(0);
	await expect(nav.getByRole('button', { name: 'Next' })).toBeDisabled();
	await nav.getByRole('button', { name: 'Previous' }).click();
	await expect(nav.locator('[aria-current="page"]')).toHaveText('10');
	await page.getByLabel('of', { exact: true }).fill('0');
	await expect(nav).toHaveCount(0);
});

test('links navigate, and keep focus at the end', async ({ page }) => {
	const nav = articles(page);
	await expect(nav.getByRole('link', { name: '2', exact: true })).toHaveAttribute('href', '?page=2');
	await nav.getByRole('link', { name: '20', exact: true }).click();
	await expect(page).toHaveURL(/page=20$/);
	const previous = nav.getByRole('link', { name: 'Previous' });
	const next = nav.getByRole('link', { name: 'Next' });
	await expect(next).toBeDisabled();
	await expect(next).not.toHaveAttribute('href');
	await previous.click();
	await expect(page).toHaveURL(/page=19$/);
	await expect(next).toBeEnabled();
	await next.focus();
	await page.keyboard.press('Enter');
	await expect(page).toHaveURL(/page=20$/);
	await expect(next).toBeDisabled();
	await expect(next).toBeFocused();
});

test('arrows point the other way in right-to-left', async ({ page }) => {
	const scale = (name: string) =>
		page.getByRole('button', { name }).first().locator('svg').evaluate((svg) => getComputedStyle(svg).scale);
	expect(await scale('Next')).toBe('none');
	expect(await scale('التالي')).toBe('-1 1');
	const box = async (name: string) => (await page.getByRole('button', { name }).boundingBox())!;
	expect((await box('التالي')).x).toBeLessThan((await box('السابق')).x);
});

test('next does not move while paging', async ({ page }) => {
	const nav = orders(page);
	const next = nav.getByRole('button', { name: 'Next' });
	const x = async () => Math.round((await next.boundingBox())!.x);
	const start = await x();
	for (let i = 2; i <= 9; i++) {
		await next.click();
		expect(Math.abs((await x()) - start)).toBeLessThanOrEqual(1);
	}
});

test('fits one line on a phone, and keeps the names', async ({ page }) => {
	await page.setViewportSize({ width: 360, height: 640 });
	const nav = orders(page);
	await expect(nav.getByText('Next')).toBeHidden();
	await expect(nav.getByRole('button', { name: 'Next' })).toBeVisible();
	expect(await nav.evaluate((element: HTMLElement) => element.offsetHeight)).toBe(36);
});

test.describe('without JavaScript', () => {
	test.use({ javaScriptEnabled: false });
	test('links work', async ({ page }) => {
		await articles(page).getByRole('link', { name: 'Next' }).click();
		await expect(page).toHaveURL(/page=2$/);
		await expect(articles(page).locator('[aria-current="page"]')).toHaveText('2');
	});
});
