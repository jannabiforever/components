import { expect, test, type Page } from '@playwright/test';

const alert = (page: Page) => page.getByRole('alertdialog');
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });

test.beforeEach(async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('/alert-dialog', { waitUntil: 'networkidle' });
});

test('data reaches the words, and the answer comes back', async ({ page }) => {
	await button(page, 'Destructive').click();
	await expect(alert(page)).toHaveAccessibleName('Delete a.txt?');
	await expect(alert(page)).toHaveAccessibleDescription('This cannot be undone.');
	await expect(button(page, 'Keep it')).toBeFocused();
	await button(page, 'Delete').click();
	await expect(page.getByRole('status')).toHaveText('action');
});

test('a disabled action waits for the typed name', async ({ page }) => {
	await button(page, 'Type to confirm').click();
	await expect(page.getByLabel('File name')).toBeFocused();
	await expect(button(page, 'Delete')).toBeDisabled();
	await page.keyboard.type('a.txt');
	await expect(button(page, 'Delete')).toBeEnabled();
});

test('it fits a narrow screen', async ({ page }) => {
	await page.setViewportSize({ width: 280, height: 500 });
	for (const name of ['Basic', 'Small', 'Destructive', 'Type to confirm']) {
		await button(page, name).click();
		const box = await alert(page).locator('.alert-dialog').boundingBox();
		expect(box?.x).toBeGreaterThanOrEqual(0);
		expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(280);
		await page.keyboard.press('Escape');
		await expect(alert(page)).toHaveCount(0);
	}
});
