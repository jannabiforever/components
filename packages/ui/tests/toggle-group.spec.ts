import { expect, test, type Page } from '@playwright/test';

// Firefox measures boxes with tiny rounding errors, so sizes are compared with `toBeCloseTo`.
const items = (page: Page, name: string) =>
	page.getByRole('group', { name, exact: true }).getByRole('button');
const style = (page: Page, name: string, index: number, property: string) =>
	items(page, name)
		.nth(index)
		.evaluate((item, name) => getComputedStyle(item).getPropertyValue(name), property);

test.beforeEach(async ({ page }) => {
	await page.goto('/toggle-group', { waitUntil: 'networkidle' });
});

test('an item that is on looks different from one that is off', async ({ page }) => {
	const background = (index: number) => style(page, 'Default', index, 'background-color');
	const [on, off] = [await background(0), await background(2)];
	expect(on).not.toBe(off);
	await items(page, 'Default').nth(2).click();
	await expect(items(page, 'Default').nth(2)).toHaveAttribute('aria-pressed', 'true');
	await expect.poll(() => background(2)).toBe(on);
});

test('an icon item is square and has a name', async ({ page }) => {
	const bold = items(page, 'Default').first();
	await expect(bold).toHaveAccessibleName('bold');
	const box = await bold.boundingBox();
	expect(box!.width).toBeCloseTo(box!.height);
});

test('joined items touch, and separate ones do not', async ({ page }) => {
	const gap = async (name: string) => {
		const [a, b] = [
			await items(page, name).nth(0).boundingBox(),
			await items(page, name).nth(1).boundingBox()
		];
		return Math.round(b!.x - (a!.x + a!.width));
	};
	expect(await gap('Outline')).toBe(8);
	expect(await gap('Joined')).toBe(0);
	expect(await style(page, 'Joined', 1, 'border-left-width')).toBe('0px');
	expect(await style(page, 'Joined', 1, 'border-top-left-radius')).toBe('0px');
});

test('right to left, the first item is round on the right', async ({ page }) => {
	expect(await style(page, 'العرض', 0, 'border-top-right-radius')).not.toBe('0px');
	expect(await style(page, 'العرض', 0, 'border-top-left-radius')).toBe('0px');
	await items(page, 'العرض').first().focus();
	await page.keyboard.press('ArrowLeft');
	await expect(items(page, 'العرض').nth(1)).toBeFocused();
});

test('sizes match the other controls', async ({ page }) => {
	for (const [size, height] of [
		['sm', 32],
		['default', 36],
		['lg', 40]
	] as const) {
		const box = await items(page, `Size ${size}`).first().boundingBox();
		expect(box!.height).toBeCloseTo(height);
	}
});

test('a class of your own overrides the look', async ({ page }) => {
	const box = await items(page, 'Font weight').first().boundingBox();
	expect(box!.height).toBeCloseTo(64);
});

test('a joined group is only as tall as its items in a parent that stretches', async ({ page }) => {
	const group = page.getByRole('group', { name: 'Vertical, joined' });
	const [box, last] = [await group.boundingBox(), await group.getByRole('button').last().boundingBox()];
	expect(box!.y + box!.height).toBeCloseTo(last!.y + last!.height, 0);
});
