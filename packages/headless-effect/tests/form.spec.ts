import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
	await page.goto('/form', { waitUntil: 'networkidle' });
});

test('preventDefault stops the submit, also for a press ignored while pending', async ({ page }) => {
	await page.getByRole('button', { name: 'Send' }).dblclick();
	await page.waitForTimeout(100);
	await expect(page.getByTestId('runs')).toHaveText('1');
	await expect(page.getByTestId('submits')).toHaveText('0');
});

test('leaves the submit alone without preventDefault', async ({ page }) => {
	await page.getByLabel('Prevent submit').uncheck();
	await page.getByRole('button', { name: 'Send' }).dblclick();
	await page.waitForTimeout(100);
	await expect(page.getByTestId('runs')).toHaveText('1');
	await expect(page.getByTestId('submits')).toHaveText('2');
});
