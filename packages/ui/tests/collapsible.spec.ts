import { expect, test, type Page } from '@playwright/test';

const trigger = (page: Page, name: string) => page.getByRole('button', { name });
const height = (page: Page, name: string) =>
	trigger(page, name).evaluate(
		(button) =>
			document.getElementById(button.getAttribute('aria-controls') ?? '')!.getBoundingClientRect()
				.height
	);

test.beforeEach(async ({ page }) => {
	await page.goto('/collapsible', { waitUntil: 'networkidle' });
});

test('another button component can be the trigger', async ({ page }) => {
	await expect(page.getByText('2 items')).toBeHidden();
	expect(await height(page, 'Order details')).toBe(0);
	await trigger(page, 'Order details').click();
	await expect(page.getByText('2 items')).toBeVisible();
	await trigger(page, 'Order details').press('Enter');
	await expect(page.getByText('2 items')).toBeHidden();
	await trigger(page, 'Order details').press('Space');
	await expect(page.getByText('2 items')).toBeVisible();
});

test('the height moves while it opens', async ({ page }) => {
	// Slow enough to look at the middle.
	await page.addStyleTag({ content: ':root { --ui-duration: 600ms !important }' });
	await trigger(page, 'Order details').click();
	await page.waitForTimeout(200);
	const middle = await height(page, 'Order details');
	await page.waitForTimeout(700);
	const open = await height(page, 'Order details');
	expect(middle).toBeGreaterThan(0);
	expect(middle).toBeLessThan(open);
});

test('clips while closed, but not once open', async ({ page }) => {
	const clip = page.getByText('2 items').locator('..');
	await expect(clip).toHaveCSS('overflow', 'hidden');
	await trigger(page, 'Order details').click();
	await expect(clip).toHaveCSS('overflow', 'visible');
	await trigger(page, 'Order details').click();
	await expect(clip).toHaveCSS('overflow', 'hidden');
});

test('disabled takes no space while closed and does not open', async ({ page }) => {
	await expect(trigger(page, 'Billing')).toBeDisabled();
	await trigger(page, 'Billing').click({ force: true });
	expect(await height(page, 'Billing')).toBe(0);
	await expect(page.getByText('Only the owner')).toBeHidden();
});

test('reduced motion opens at once', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await trigger(page, 'Order details').click();
	const first = await height(page, 'Order details');
	await page.waitForTimeout(200);
	expect(first).toBeGreaterThan(0);
	expect(await height(page, 'Order details')).toBe(first);
});
