import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
	await page.goto('/dialog/parts', { waitUntil: 'networkidle' });
});

test('the app styles the dialog element, and changes it while open', async ({ page }) => {
	await page.getByRole('button', { name: 'open' }).click();
	const shell = page.locator('dialog[open]');
	await expect(shell).toHaveClass('card');
	await expect(shell).toHaveAttribute('data-testid', 'shell');
	await expect(shell).toHaveAttribute('data-attached', 'DIALOG');
	await expect(shell).toHaveCSS('padding-top', '7px');
	await expect(shell).toHaveCSS('width', '200px');
	const backdrop = await shell.evaluate((el) => getComputedStyle(el, '::backdrop').backgroundColor);
	expect(backdrop).toBe('rgba(1, 2, 3, 0.5)');
	await page.getByRole('button', { name: 'toggle width' }).click();
	await expect(shell).toHaveCSS('width', '400px');
});

test('the title and description name the dialog from the moment it shows', async ({ page }) => {
	await page.evaluate(() => {
		const { showModal } = HTMLDialogElement.prototype;
		HTMLDialogElement.prototype.showModal = function () {
			for (const name of ['aria-labelledby', 'aria-describedby']) {
				const id = this.getAttribute(name);
				this.dataset[name.slice(5)] = (id && document.getElementById(id)?.textContent) ?? 'none';
			}
			showModal.call(this);
		};
	});
	await page.getByRole('button', { name: 'open' }).click();
	const shell = page.getByRole('dialog', { name: 'Delete file' });
	await expect(shell).toHaveAccessibleDescription('This cannot be undone.');
	await expect(shell).toHaveAttribute('data-labelledby', 'Delete file');
	await expect(shell).toHaveAttribute('data-describedby', 'This cannot be undone.');
	await expect(page.getByRole('heading', { level: 3, name: 'Delete file' })).toHaveClass('title');

	await page.getByRole('button', { name: 'toggle description' }).click();
	await expect(shell).not.toHaveAttribute('aria-describedby');
	await page.getByRole('button', { name: 'toggle description' }).click();
	await expect(shell).toHaveAccessibleDescription('This cannot be undone.');
});

test('Close dismisses, unless its click is prevented', async ({ page }) => {
	await page.getByRole('button', { name: 'open' }).click();
	await page.getByRole('button', { name: 'stay' }).click();
	await page.waitForTimeout(100);
	await expect(page.locator('dialog[open]')).toHaveCount(1);
	await page.getByRole('button', { name: 'cancel' }).click();
	await expect(page.locator('dialog[open]')).toHaveCount(0);
	await expect(page.locator('output')).toHaveText('undefined');
	await expect(page.getByRole('button', { name: 'open' })).toBeFocused();
});
