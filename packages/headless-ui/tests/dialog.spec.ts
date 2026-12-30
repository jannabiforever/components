import { expect, test } from '@playwright/test';

const shown = 'dialog[open]';

test('keeps context, focus and results', async ({ page }) => {
	await page.goto('/dialog', { waitUntil: 'networkidle' });
	const opener = page.getByRole('button', { name: 'delete' });
	await opener.click();
	await expect(page.locator(shown)).toContainText('from-page');
	await page.getByRole('button', { name: 'yes' }).click();
	await expect(page.locator('#log')).toHaveText('true');
	await expect(opener).toBeFocused();
	await opener.click();
	await page.keyboard.press('Escape');
	await expect(page.locator('#log')).toHaveText('true,undefined');
});

test('navigating away in the app closes an open dialog', async ({ page }) => {
	await page.goto('/dialog', { waitUntil: 'networkidle' });
	await page.getByRole('link', { name: 'lifecycle' }).click();
	await page.getByRole('button', { name: 'open', exact: true }).click();
	await expect(page.locator(shown)).toHaveCount(1);
	await page.goBack();
	await expect(page.locator(shown)).toHaveCount(0);
	// The provider outlives the page, so the next page can use it.
	await page.getByRole('button', { name: 'delete' }).click();
	await expect(page.locator(shown)).toContainText('A.TXT');
});

test('removing the owner settles it, and a late open shows nothing', async ({ page }) => {
	await page.goto('/dialog/lifecycle', { waitUntil: 'networkidle' });
	await page.getByRole('button', { name: 'open then remove owner' }).click();
	await expect(page.locator(shown)).toHaveCount(1);
	await expect(page.locator(shown)).toHaveCount(0);
	await expect(page.getByRole('button', { name: 'open then remove owner' })).toBeFocused();
	await expect(page.locator('pre')).toHaveText('result:undefined');
	await page.getByRole('button', { name: 'open late' }).click();
	await expect(page.locator('pre')).toHaveText('result:undefined\nresult:undefined');
	await expect(page.locator(shown)).toHaveCount(0);
});

test('removing the content settles it, and opening without content fails', async ({ page }) => {
	await page.goto('/dialog/lifecycle', { waitUntil: 'networkidle' });
	await page.getByRole('button', { name: 'open then remove content' }).click();
	await expect(page.locator(shown)).toHaveCount(1);
	await expect(page.locator(shown)).toHaveCount(0);
	await expect(page.getByRole('button', { name: 'open then remove content' })).toBeFocused();
	await expect(page.locator('pre')).toHaveText('result:undefined');
	await page.getByRole('button', { name: 'open', exact: true }).click();
	await expect(page.locator('pre')).toContainText('error:This dialog has no mounted Dialog.Content');
});

test('a provider inside another fails', async ({ page, browserName }) => {
	await page.goto('/dialog/lifecycle', { waitUntil: 'networkidle' });
	const logged: string[] = [];
	page.on('console', (message) => logged.push(message.text()));
	await page.getByRole('button', { name: 'nest' }).click();
	await expect(page.locator('pre')).toContainText('error:');
	// SvelteKit hides the message from the boundary but logs it. Firefox does not give its text.
	if (browserName !== 'firefox') {
		await expect
			.poll(() => logged.join())
			.toContain('There is already a Dialog.Provider above this one');
	}
});

test('closing a lower dialog dismisses the one above it and gives focus back', async ({ page }) => {
	await page.goto('/dialog/lower', { waitUntil: 'networkidle' });
	await page.getByRole('button', { name: 'open lower' }).click();
	await page.getByRole('button', { name: 'open upper' }).click();
	await page.getByRole('button', { name: 'finish lower' }).click();
	await expect(page.locator(shown)).toHaveCount(0);
	await expect(page.locator('output')).toHaveText('upper:undefined lower:saved');
	await expect(page.getByRole('button', { name: 'open lower' })).toBeFocused();
});
