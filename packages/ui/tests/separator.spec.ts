import { expect, test } from '@playwright/test';

test.beforeEach(({ page }) => page.goto('/separator'));

test('a separator is announced, and a decorative one is not', async ({ page }) => {
	await expect(page.getByRole('separator')).toHaveCount(3);
	await expect(page.getByTestId('list').locator('hr')).toHaveCount(2);
	await expect(page.getByTestId('list').getByRole('separator')).toHaveCount(0);
});

test('only a vertical separator states its direction, since horizontal is the default', async ({ page }) => {
	await expect(page.getByTestId('vertical')).toHaveAttribute('aria-orientation', 'vertical');
	await expect(page.getByTestId('horizontal')).not.toHaveAttribute('aria-orientation');
});

test('the line is 1px thick and fills its container', async ({ page }) => {
	const size = (id: string) =>
		page.getByTestId(id).evaluate((line) => {
			const own = line.getBoundingClientRect();
			const parent = line.parentElement!.getBoundingClientRect();
			return { width: own.width, height: own.height, parentWidth: parent.width, parentHeight: parent.height };
		});

	const horizontal = await size('horizontal');
	expect(horizontal.height).toBe(1);
	expect(horizontal.width).toBe(horizontal.parentWidth);

	const vertical = await size('vertical');
	expect(vertical.width).toBe(1);
	expect(vertical.height).toBe(vertical.parentHeight);
	expect(vertical.height).toBeGreaterThan(10);
});

test('the line stays visible in forced colours mode', async ({ page }) => {
	await page.emulateMedia({ forcedColors: 'active' });
	const { line, page: behind } = await page.getByTestId('horizontal').evaluate((element) => ({
		line: getComputedStyle(element).borderTopColor,
		page: getComputedStyle(document.body).backgroundColor
	}));
	expect(line).not.toBe(behind);
});
