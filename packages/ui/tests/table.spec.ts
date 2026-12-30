import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
	await page.goto('/table');
	// The region only exists once the page has hydrated and measured itself.
	await expect(page.getByRole('region', { name: 'Hours by month' })).toBeVisible();
});

test('the caption names the table, and headers have a scope', async ({ page }) => {
	const table = page.getByRole('table', { name: 'Recent invoices' });
	await expect(table).toHaveAttribute('data-testid', 'invoices');
	await expect(table.getByRole('columnheader')).toHaveCount(4);
	await expect(table.getByRole('columnheader', { name: 'Amount' })).toHaveAttribute('scope', 'col');
	await expect(table.getByRole('rowheader', { name: 'INV001' })).toHaveAttribute('scope', 'row');
	await expect(table.getByRole('rowheader', { name: 'Total' })).toHaveAttribute('colspan', '3');
});

test('a table that overflows is a named tab stop and scrolls by keyboard', async ({ page }) => {
	const region = page.getByRole('region', { name: 'Hours by month' });
	await expect(region).toHaveAttribute('tabindex', '0');
	await page.getByRole('radio', { name: 'INV002' }).focus();
	await page.keyboard.press('Tab');
	await expect(region).toBeFocused();
	// Pressed again if needed: WebKit drops a key that comes in the same moment as the focus.
	await expect(async () => {
		await page.keyboard.press('ArrowRight');
		await expect
			.poll(() => region.evaluate((element) => element.scrollLeft), { timeout: 500 })
			.toBeGreaterThan(0);
	}).toPass({ timeout: 5000 });

	const rtl = page.getByRole('region', { name: 'الساعات حسب الشهر' });
	await page.keyboard.press('Tab');
	await expect(rtl).toBeFocused();
	await expect(async () => {
		await page.keyboard.press('ArrowLeft');
		await expect
			.poll(() => rtl.evaluate((element) => element.scrollLeft), { timeout: 500 })
			.toBeLessThan(0);
	}).toPass({ timeout: 5000 });
});

test('only a table that overflows is a tab stop, also after a resize', async ({ page }) => {
	await expect(page.getByRole('region')).toHaveCount(2);
	await page.setViewportSize({ width: 200, height: 800 });
	await expect(page.getByRole('region', { name: 'Recent invoices' })).toBeVisible();
	await page.setViewportSize({ width: 1280, height: 800 });
	await expect(page.getByRole('region')).toHaveCount(2);
});

test('a wide table does not widen the page', async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 800 });
	await expect(page.getByRole('region', { name: 'Recent invoices' })).toBeVisible();
	expect(
		await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
	).toBeLessThanOrEqual(0);
});

test('aria-label names the wrapper too', async ({ page }) => {
	await page.setViewportSize({ width: 180, height: 800 });
	await expect(page.getByRole('region', { name: 'Choose an invoice' })).toBeVisible();
});

test('sort and selection attributes reach the elements, and a selected row looks selected', async ({
	page
}) => {
	const table = page.getByRole('table', { name: 'Choose an invoice' });
	const header = table.getByRole('columnheader', { name: 'Invoice' });
	await expect(header).toHaveAttribute('aria-sort', 'ascending');
	await header.getByRole('button').click();
	await expect(header).toHaveAttribute('aria-sort', 'descending');

	const row = table.getByRole('row').filter({ hasText: 'INV001' });
	await expect(row).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
	await table.getByRole('radio', { name: 'INV001' }).check();
	await expect(row).toHaveAttribute('data-state', 'selected');
	const muted = await page.evaluate(() => {
		const probe = document.body.appendChild(document.createElement('i'));
		probe.style.backgroundColor = 'var(--ui-muted)';
		return getComputedStyle(probe).backgroundColor;
	});
	await row.hover();
	await expect(row).toHaveCSS('background-color', muted);
	await page.mouse.move(0, 0);
	await expect(row).toHaveCSS('background-color', muted);
});

test('alignment follows the text direction', async ({ page }) => {
	const textIsAtLeft = (name: string, header: string) =>
		page
			.getByRole('table', { name })
			.getByRole(header === 'Jan' ? 'columnheader' : 'rowheader', { name: header })
			.evaluate((cell) => {
				const range = document.createRange();
				range.selectNodeContents(cell);
				const text = range.getBoundingClientRect();
				const box = cell.getBoundingClientRect();
				return text.left - box.left <= box.right - text.right;
			});
	expect(await textIsAtLeft('Hours by month', 'Grace Hopper')).toBe(true);
	expect(await textIsAtLeft('الساعات حسب الشهر', 'عمر')).toBe(false);
	await expect(page.getByRole('columnheader', { name: 'Jan' }).first()).toHaveCSS(
		'text-align',
		'end'
	);
});
