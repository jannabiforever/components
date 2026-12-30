import { expect, test, type Locator } from '@playwright/test';

test.beforeEach(async ({ page }) => {
	await page.goto('/button-group', { waitUntil: 'networkidle' });
});

/** Which corners are round, clockwise from the top left. */
const corners = (target: Locator) =>
	target.evaluate((element) => {
		const style = getComputedStyle(element);
		return [
			style.borderTopLeftRadius,
			style.borderTopRightRadius,
			style.borderBottomRightRadius,
			style.borderBottomLeftRadius
		].map((radius) => parseFloat(radius) > 0);
	});

const LEFT = [true, false, false, true];
const RIGHT = [false, true, true, false];
const NONE = [false, false, false, false];

test('a row is round only at its ends, with one border between buttons', async ({ page }) => {
	const buttons = page.getByRole('group', { name: 'Size default' }).getByRole('button');
	expect(await corners(buttons.nth(0))).toEqual(LEFT);
	expect(await corners(buttons.nth(1))).toEqual(NONE);
	expect(await corners(buttons.nth(3))).toEqual(RIGHT);
	await expect(buttons.nth(0)).toHaveCSS('border-left-width', '1px');
	await expect(buttons.nth(1)).toHaveCSS('border-left-width', '0px');
	const [first, second] = [await buttons.nth(0).boundingBox(), await buttons.nth(1).boundingBox()];
	expect(first!.x + first!.width).toBeCloseTo(second!.x, 1);
});

test('a column is round at the top and bottom', async ({ page }) => {
	const buttons = page.getByRole('group', { name: 'Zoom' }).getByRole('button');
	expect(await corners(buttons.nth(0))).toEqual([true, true, false, false]);
	expect(await corners(buttons.nth(1))).toEqual([false, false, true, true]);
	await expect(buttons.nth(1)).toHaveCSS('border-top-width', '0px');
});

test('right to left swaps the ends', async ({ page }) => {
	const buttons = page.getByRole('group', { name: 'RTL' }).getByRole('button');
	expect(await corners(buttons.nth(0))).toEqual(RIGHT);
	expect(await corners(buttons.nth(1))).toEqual(LEFT);
});

test('the separator follows the direction of the group', async ({ page }) => {
	const size = (group: string) =>
		page
			.getByRole('group', { name: group })
			.locator('div')
			.evaluate((element: HTMLElement) => [element.offsetWidth, element.offsetHeight]);
	const [rowWidth, rowHeight] = await size('Clipboard');
	expect([rowWidth, rowHeight]).toEqual([1, 36]);
	const [columnWidth, columnHeight] = await size('Edit');
	expect(columnHeight).toBe(1);
	expect(columnWidth).toBeGreaterThan(36);
});

test('an open menu in the group does not change its corners', async ({ page }) => {
	const more = page.getByRole('button', { name: 'More ways to follow' });
	expect(await corners(more)).toEqual(RIGHT);
	await more.click();
	const menu = page.getByText('Mute');
	await expect(menu).toBeVisible();
	expect(await corners(more)).toEqual(RIGHT);
	expect(await corners(menu)).toEqual([true, true, true, true]);
});

test('groups in a group are apart, and each keeps its ends', async ({ page }) => {
	const numbers = page.getByRole('group', { name: 'Page number' });
	const step = page.getByRole('group', { name: 'Step' });
	const [left, right] = [await numbers.boundingBox(), await step.boundingBox()];
	expect(right!.x - (left!.x + left!.width)).toBeCloseTo(8, 1);
	expect(await corners(numbers.getByRole('button').last())).toEqual(RIGHT);
	expect(await corners(step.getByRole('button').first())).toEqual(LEFT);
});

test('the focused button is above the next one', async ({ page }) => {
	const buttons = page.getByRole('group', { name: 'Size default' }).getByRole('button');
	await buttons.nth(0).focus();
	await page.keyboard.press('Tab');
	await expect(buttons.nth(1)).toBeFocused();
	await expect(buttons.nth(1)).toHaveCSS('z-index', '1');
	await expect(buttons.nth(2)).toHaveCSS('z-index', 'auto');
});

test('the label names the input and focuses it', async ({ page }) => {
	const input = page.getByLabel('https://');
	await page.getByText('https://').click();
	await expect(input).toBeFocused();
});
