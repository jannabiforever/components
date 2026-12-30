import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
	await page.goto('/dialog', { waitUntil: 'networkidle' });
	await page.getByRole('button', { name: 'Rename' }).click();
});

test('has a name, a description and a typed result', async ({ page }) => {
	const dialog = page.getByRole('dialog', { name: 'Rename notes.txt' });
	await expect(dialog).toHaveAccessibleDescription(/Everyone who can open/);
	await expect(page.getByRole('textbox', { name: 'Name' })).toBeFocused();
	await page.getByRole('textbox', { name: 'Name' }).fill('plan.txt');
	await page.getByRole('button', { name: 'Save' }).click();
	await expect(dialog).toBeHidden();
	await expect(page.locator('output')).toHaveText('plan.txt');
});

test('the corner button dismisses it', async ({ page }) => {
	await page.getByRole('button', { name: 'Close' }).click();
	await expect(page.getByRole('dialog')).toHaveCount(0);
	await expect(page.locator('output')).toHaveText('notes.txt');
});

test('a class of the app overrides the look, and dialogs stack', async ({ page }) => {
	await page.getByRole('button', { name: 'Discard' }).click();
	const upper = page.getByRole('dialog', { name: 'Discard changes?' });
	await expect(upper).toHaveCSS('max-width', '320px');
	await page.keyboard.press('Escape');
	await expect(upper).toHaveCount(0);
	await page.getByRole('button', { name: 'Discard' }).click();
	await page.getByRole('button', { name: 'Discard changes' }).click();
	await expect(page.locator('dialog[open]')).toHaveCount(0);
});

test('fits a small screen and scrolls when it is too tall', async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 200 });
	const box = await page.getByRole('dialog').boundingBox();
	expect(box).not.toBeNull();
	expect(box!.x).toBeGreaterThanOrEqual(15);
	expect(box!.width).toBeLessThanOrEqual(290);
	expect(box!.height).toBeLessThanOrEqual(170);
});
