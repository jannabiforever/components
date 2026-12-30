import { expect, test, type Page } from '@playwright/test';

/** Waits until the page answers events. The markup is there before that. */
async function open(page: Page, query = '') {
	await page.goto(`/calendar?${query}`, { waitUntil: 'networkidle' });
}
const day = (page: Page, date: string) => page.locator(`[data-date="${date}"]:not([data-outside])`);
const tabStops = (page: Page) => page.locator('td[tabindex="0"]');

test('keys move focus between days, and change the month when they leave it', async ({ page }) => {
	await open(page, 'value=2026-12-15');
	await day(page, '2026-12-15').focus();
	for (const [key, date] of [
		['ArrowLeft', '2026-12-14'],
		['ArrowRight', '2026-12-15'],
		['ArrowUp', '2026-12-08'],
		['ArrowDown', '2026-12-15'],
		['Home', '2026-12-13'],
		['End', '2026-12-19'],
		['PageDown', '2027-01-19'],
		['PageUp', '2026-12-19'],
		['Shift+PageDown', '2027-12-19'],
		['Shift+PageUp', '2026-12-19'],
		['ArrowDown', '2026-12-26'],
		['ArrowDown', '2027-01-02'],
		['ArrowLeft', '2027-01-01'],
		['ArrowLeft', '2026-12-31']
	] as const) {
		await page.keyboard.press(key);
		await expect(day(page, date), key).toBeFocused();
		await expect(tabStops(page)).toHaveCount(1);
	}
});

test('left and right swap in right-to-left text', async ({ page }) => {
	await open(page, 'value=2026-12-15&dir=rtl');
	await day(page, '2026-12-15').focus();
	await page.keyboard.press('ArrowLeft');
	await expect(day(page, '2026-12-16')).toBeFocused();
});

test('Tab reaches the selected day, or today when none is selected', async ({ page }) => {
	await open(page, 'value=2026-12-15');
	await expect(tabStops(page)).toHaveAttribute('data-date', '2026-12-15');
	await open(page);
	await expect(tabStops(page)).toHaveAttribute('data-date', '2026-12-30');
	await page.getByRole('button', { name: 'next month' }).click();
	await expect(tabStops(page)).toHaveAttribute('data-date', '2027-01-01');
});

test('a click, Enter and Space each pick once', async ({ page }) => {
	await open(page);
	const output = page.locator('output');
	await day(page, '2026-12-10').click();
	await expect(output).toHaveText('2026-12-10 1');
	await expect(day(page, '2026-12-10')).toHaveAttribute('aria-selected', 'true');
	await page.keyboard.press('ArrowRight');
	await page.keyboard.press('Enter');
	await expect(output).toHaveText('2026-12-11 2');
	await page.keyboard.press('ArrowRight');
	await page.keyboard.press('Space');
	await expect(output).toHaveText('2026-12-12 3');
	await expect(page.locator('td[aria-selected="true"]')).toHaveCount(1);
});

test('a disabled day can be reached but not picked', async ({ page }) => {
	await open(page, 'value=2026-12-24');
	await day(page, '2026-12-24').focus();
	await page.keyboard.press('ArrowRight');
	await expect(day(page, '2026-12-25')).toBeFocused();
	await expect(day(page, '2026-12-25')).toHaveAttribute('aria-disabled', 'true');
	await page.keyboard.press('Enter');
	// Forced, because Playwright waits for an `aria-disabled` element to become enabled.
	await day(page, '2026-12-25').click({ force: true });
	await expect(page.locator('output')).toHaveText('2026-12-24 0');
});

test('keys and buttons stop at min and max', async ({ page }) => {
	await open(page, 'min=2026-12-10&max=2027-01-20');
	const previous = page.getByRole('button', { name: 'last month' });
	const next = page.getByRole('button', { name: 'next month' });
	await expect(previous).toHaveAttribute('aria-disabled', 'true');
	await previous.click({ force: true });
	await expect(page.getByRole('grid', { name: 'December 2026' })).toBeVisible();
	await day(page, '2026-12-30').focus();
	await page.keyboard.press('PageUp');
	await expect(day(page, '2026-12-10')).toBeFocused();
	await page.keyboard.press('Shift+PageDown');
	await expect(day(page, '2027-01-20')).toBeFocused();
	// The button keeps focus when it runs out of months.
	await expect(next).toHaveAttribute('aria-disabled', 'true');
	await previous.click();
	await next.focus();
	await page.keyboard.press('Enter');
	await expect(next).toHaveAttribute('aria-disabled', 'true');
	await expect(next).toBeFocused();
});

test('picking a day of the next month shows that month and keeps focus on the day', async ({ page }) => {
	await open(page);
	await page.locator('[data-date="2027-01-02"][data-outside]').click();
	await expect(page.locator('output')).toHaveText('2027-01-02 1');
	await expect(page.getByRole('grid', { name: 'January 2027' })).toBeVisible();
	await expect(day(page, '2027-01-02')).toBeFocused();
});

test('two months change only when focus leaves both', async ({ page }) => {
	await open(page, 'months=2&value=2026-12-31');
	const december = page.getByRole('grid', { name: 'December 2026' });
	await day(page, '2026-12-31').focus();
	await page.keyboard.press('ArrowRight');
	await expect(day(page, '2027-01-01')).toBeFocused();
	await expect(december).toBeVisible();
	await page.keyboard.press('PageDown');
	await expect(day(page, '2027-02-01')).toBeFocused();
	await expect(december).toHaveCount(0);
	await expect(page.getByRole('grid', { name: 'January 2027' })).toBeVisible();
	await page.keyboard.press('PageUp');
	await page.keyboard.press('PageUp');
	await expect(day(page, '2026-12-01')).toBeFocused();
	await expect(page.getByRole('grid')).toHaveCount(2);
	await expect(december).toBeVisible();
});

test('names come from the locale', async ({ page }) => {
	await open(page, 'locale=ko-KR');
	await expect(page.getByRole('grid', { name: '2026년 12월' })).toBeVisible();
	await expect(page.getByRole('button', { name: '다음 달' })).toBeVisible();
	await expect(page.getByRole('gridcell', { name: '2026년 12월 30일 수요일' })).toHaveAttribute(
		'aria-current',
		'date'
	);
});

test('browser shortcuts are left alone', async ({ page }) => {
	await open(page, 'value=2026-12-15');
	await day(page, '2026-12-15').focus();
	await page.keyboard.press('Control+ArrowRight');
	await expect(day(page, '2026-12-15')).toBeFocused();
});
