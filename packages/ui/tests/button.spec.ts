import { expect, test, type Locator } from '@playwright/test';

test.beforeEach(async ({ page }) => {
	await page.goto('/button', { waitUntil: 'networkidle' });
});

const background = (target: Locator) =>
	target.evaluate((element) => getComputedStyle(element).backgroundColor);

test('onpress reaches the button', async ({ page }) => {
	const button = page.getByRole('button', { name: 'Pressed' });
	await button.click();
	await button.press('Enter');
	await expect(button).toHaveText('Pressed 2');
});

test('moves down while held', async ({ page }) => {
	const button = page.getByRole('button', { name: 'Pressed' });
	const translate = () => button.evaluate((element) => getComputedStyle(element).translate);
	expect(await translate()).toBe('none');
	await button.hover();
	await page.mouse.down();
	await expect.poll(translate).toBe('0px 1px');
	await page.mouse.move(0, 0);
	await expect.poll(translate).toBe('none');
	await page.mouse.up();
});

test('an icon button is square and has a name, at every size', async ({ page }) => {
	for (const [size, side] of Object.entries({ xs: 24, sm: 32, default: 36, lg: 40 })) {
		const button = page.getByRole('button', { name: `Add ${size}` });
		// Rounded, because Firefox reports positions with a small error.
		const box = await button.evaluate((element: HTMLElement) => [
			element.offsetWidth,
			element.offsetHeight
		]);
		expect(box).toEqual([side, side]);
	}
});

test('an icon takes the size the button gives it', async ({ page }) => {
	const icon = (size: string) => page.getByRole('button', { name: `Add ${size}` }).locator('svg');
	await expect(icon('default')).toHaveCSS('width', '16px');
	await expect(icon('xs')).toHaveCSS('width', '12px');
});

test('a link button is a link', async ({ page }) => {
	await page.getByRole('link', { name: 'Go' }).click();
	await expect(page).toHaveURL(/#link$/);
});

test('hover changes an enabled button only', async ({ page }) => {
	for (const [index, changes] of [
		[0, true],
		[1, false]
	] as const) {
		const button = page.getByRole('button', { name: 'outline', exact: true }).nth(index);
		await page.mouse.move(0, 0);
		const before = await background(button);
		await button.hover({ force: true });
		await page.waitForTimeout(300);
		expect((await background(button)) !== before).toBe(changes);
	}
});

test('your own class wins over the look', async ({ page }) => {
	await expect(page.getByRole('button', { name: 'Pressed' })).toHaveCSS('border-radius', '9999px');
});

test('Tab shows a focus outline', async ({ page }) => {
	const button = page.getByRole('button', { name: 'default', exact: true }).first();
	await button.focus();
	await page.keyboard.press('Shift+Tab');
	await button.focus();
	await expect(button).toHaveCSS('outline-style', 'solid');
});
