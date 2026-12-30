import { expect, test, type Page } from '@playwright/test';

const trigger = (page: Page, name: string) => page.getByRole('button', { name });
const height = (page: Page, name: string) =>
	trigger(page, name).evaluate(
		(button) =>
			document.getElementById(button.getAttribute('aria-controls') ?? '')!.getBoundingClientRect()
				.height
	);

test('opens and closes, and the height moves in between', async ({ page }) => {
	await page.goto('/accordion', { waitUntil: 'networkidle' });
	// Slow enough to look at the middle.
	await page.addStyleTag({ content: ':root { --ui-duration: 600ms !important }' });
	expect(await height(page, 'return policy')).toBe(0);
	await trigger(page, 'return policy').click();
	await page.waitForTimeout(200);
	const middle = await height(page, 'return policy');
	await expect.poll(() => height(page, 'shipping options')).toBe(0);
	await page.waitForTimeout(100);
	const open = await height(page, 'return policy');
	expect(middle).toBeGreaterThan(0);
	expect(middle).toBeLessThan(open);
	await expect(page.getByText('Send items back')).toBeVisible();
});

test('a disabled item takes no space while closed and does not open', async ({ page }) => {
	await page.goto('/accordion', { waitUntil: 'networkidle' });
	await trigger(page, 'Billing').click({ force: true });
	expect(await height(page, 'Billing')).toBe(0);
	await expect(page.getByText('Only the owner')).toBeHidden();
});

test('reduced motion opens at once', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('/accordion', { waitUntil: 'networkidle' });
	await trigger(page, 'Privacy').click();
	const first = await height(page, 'Privacy');
	await page.waitForTimeout(200);
	expect(first).toBeGreaterThan(0);
	expect(await height(page, 'Privacy')).toBe(first);
});

test('a snippet title names the trigger', async ({ page }) => {
	await page.goto('/accordion');
	await expect(page.getByRole('button', { name: 'Pro recommended' })).toBeVisible();
});
