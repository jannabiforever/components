// Keyboard and focus are tested in headless-ui. These cover what this package adds.
import { expect, test, type Page } from '@playwright/test';

const calendar = (page: Page, name: string) => page.getByRole('group', { name, exact: true });
const day = (page: Page, name: string, date: string) =>
	calendar(page, name).locator(`[data-date="${date}"]:not([data-outside])`);

test.beforeEach(({ page }) => page.goto('/calendar', { waitUntil: 'networkidle' }).then(() => {}));

test('Calendar keeps the day when it is picked again', async ({ page }) => {
	await day(page, 'Single', '2026-12-10').click();
	await expect(page.getByTestId('single')).toHaveText('2026-12-10');
	await day(page, 'Single', '2026-12-10').click();
	await expect(page.getByTestId('single')).toHaveText('2026-12-10');
});

test('RangeCalendar takes two picks in either order, across months', async ({ page }) => {
	const value = page.getByTestId('range');
	await day(page, 'Range', '2027-01-08').click();
	await expect(value).toHaveText('{"name":"started","start":"2027-01-08"}');
	await day(page, 'Range', '2026-12-29').click();
	await expect(value).toHaveText('{"name":"complete","start":"2026-12-29","end":"2027-01-08"}');
	await expect(day(page, 'Range', '2027-01-01')).toHaveAttribute('data-mark', 'range-middle');
	await expect(calendar(page, 'Range').getByRole('grid', { name: '2026년 12월' })).toBeVisible();
});

test('a range that would cross booked days starts again', async ({ page }) => {
	await day(page, 'Booked', '2026-12-10').click();
	await day(page, 'Booked', '2026-12-18').click();
	await expect(page.getByTestId('booked')).toHaveText('{"name":"started","start":"2026-12-18"}');
});

test('MultiCalendar adds and removes days, in order', async ({ page }) => {
	await day(page, 'Several', '2026-12-09').click();
	await day(page, 'Several', '2026-12-10').click();
	await expect(page.getByTestId('several')).toHaveText('2026-12-08 2026-12-09');
});

test('the menus change the month and stay inside the bounds', async ({ page }) => {
	const menus = calendar(page, 'Menus');
	await menus.getByLabel('년', { exact: true }).selectOption({ label: '2020년' });
	await expect(menus.getByRole('grid', { name: '2020년 12월' })).toBeVisible();
	await menus.getByLabel('월', { exact: true }).selectOption({ label: '3월' });
	await expect(menus.getByRole('grid', { name: '2020년 3월' })).toBeVisible();
	await expect(menus.getByRole('option', { name: '2월', exact: true })).toBeDisabled();
	// March 2027 is past the last month, so the nearest one is shown.
	await menus.getByLabel('년', { exact: true }).selectOption({ label: '2027년' });
	await expect(menus.getByRole('grid', { name: '2027년 2월' })).toBeVisible();
	await expect(menus.getByLabel('월', { exact: true })).toHaveValue('2027-02');
});

test('a preset can move the month', async ({ page }) => {
	await page.getByRole('button', { name: '1주 뒤' }).click();
	await expect(day(page, 'Presets', '2027-01-06')).toHaveAttribute('aria-selected', 'true');
});

test('cellSize sets the size of a day', async ({ page }) => {
	const box = await day(page, 'Booked', '2026-12-10').boundingBox();
	expect(box?.height).toBe(48);
	expect(box?.width).toBeGreaterThanOrEqual(48);
});
