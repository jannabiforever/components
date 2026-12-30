import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
	await page.goto('/alert');
	// The buttons work only once Svelte has taken over the server's HTML.
	await expect(async () => {
		await page.getByRole('button', { name: 'Save' }).click();
		await expect(page.getByTestId('polite')).toContainText('Saved', { timeout: 200 });
	}).toPass();
});

test('off is not a live region', async ({ page }) => {
	const basic = page.getByTestId('basic');
	await expect(basic).toBeVisible();
	await expect(basic.locator('[role], [aria-live]')).toHaveCount(0);
});

test('polite keeps one status region while its text changes', async ({ page }) => {
	const status = page.getByTestId('polite').getByRole('status');
	const before = await status.elementHandle();
	const text = await status.textContent();
	await page.getByRole('button', { name: 'Save' }).click();
	await expect(status).not.toHaveText(text ?? '');
	expect(await status.evaluate((now, old) => now === old, before)).toBe(true);
});

test('assertive announces the text without the action', async ({ page }) => {
	await page.getByRole('button', { name: 'Toggle error' }).click();
	await expect(page.getByRole('alert')).toHaveText('Connection lost');
	await expect(page.getByRole('button', { name: 'Retry' })).toBeVisible();
});

test('the icon is hidden from the accessibility tree', async ({ page }) => {
	await expect(page.getByTestId('basic').locator('svg')).toBeVisible();
	await expect(page.getByTestId('basic').locator('[aria-hidden="true"] > svg')).toHaveCount(1);
});

for (const [name, order] of [
	['action', ['svg', '.text', 'button']],
	['rtl', ['button', '.text', 'svg']]
] as const) {
	test(`${name}: parts sit side by side in reading direction`, async ({ page }) => {
		const alert = page.getByTestId(name);
		let end = 0;
		for (const part of order) {
			const box = await alert.locator(part).first().boundingBox();
			expect(box).not.toBeNull();
			expect(box!.x).toBeGreaterThanOrEqual(end);
			end = box!.x + box!.width;
		}
	});
}

test('long words do not overflow a narrow alert', async ({ page }) => {
	await page.setViewportSize({ width: 240, height: 600 });
	const alert = page.getByTestId('plain');
	await alert.locator('.text').evaluate((el) => (el.textContent = 'x'.repeat(200)));
	expect(await alert.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
});
