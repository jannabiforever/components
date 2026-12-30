import { expect, test, type Locator, type Page } from '@playwright/test';

const toggle = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const background = (target: Locator) =>
	target.evaluate((element) => getComputedStyle(element).backgroundColor);

test.beforeEach(async ({ page }) => {
	await page.goto('/toggle', { waitUntil: 'networkidle' });
});

test('the binding reaches your state', async ({ page }) => {
	await expect(toggle(page, 'Bold')).toHaveAttribute('aria-pressed', 'true');
	await toggle(page, 'Bold').click();
	await expect(toggle(page, 'Bold')).toHaveAttribute('aria-pressed', 'false');
	await expect(page.getByLabel('Bold value')).toHaveText('off');
});

test('on, off and hover look different, and hover does not hide on', async ({ page }) => {
	const [off, on] = [toggle(page, 'Off'), toggle(page, 'On')];
	const [offColour, onColour] = [await background(off), await background(on)];
	expect(onColour).not.toBe(offColour);
	await on.hover();
	await page.waitForTimeout(300);
	expect(await background(on)).toBe(onColour);
	await off.hover();
	await page.waitForTimeout(300);
	expect([offColour, onColour]).not.toContain(await background(off));
});

test('sizes match the other controls, and an icon toggle is square', async ({ page }) => {
	for (const [size, side] of Object.entries({ sm: 32, default: 36, lg: 40 })) {
		const box = (name: string) =>
			toggle(page, name).evaluate((element: HTMLElement) => [
				element.offsetWidth,
				element.offsetHeight
			]);
		expect((await box(size))[1]).toBe(side);
		expect(await box(`Icon ${size}`)).toEqual([side, side]);
	}
});

test('your own class wins over the look', async ({ page }) => {
	await expect(toggle(page, 'Pill')).toHaveCSS('border-radius', '9999px');
});
