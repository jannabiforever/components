import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
	await page.goto('/dialog', { waitUntil: 'networkidle' });
	const dialog = page.getByRole('dialog');
	// The network can be idle before the page has hydrated, and a click does nothing until then.
	await expect(async () => {
		if (!(await dialog.isVisible())) await page.getByRole('button', { name: 'Rename' }).click();
		await expect(dialog).toBeVisible({ timeout: 500 });
	}).toPass();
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

test('fades out, and not at all with reduced motion', async ({ page, browserName }) => {
	const opacityAfterEscape = async () => {
		await expect(page.getByRole('dialog')).toHaveCSS('opacity', '1');
		return page.evaluate(async () => {
			const dialog = document.querySelector('dialog')!;
			dialog.dispatchEvent(new Event('cancel', { cancelable: true }));
			await new Promise((resolve) => setTimeout(resolve, 60));
			return dialog.isConnected && dialog.checkVisibility()
				? Number(getComputedStyle(dialog).opacity)
				: null;
		});
	};
	// Slower than usual, so that a busy computer still sees it halfway.
	await page.addStyleTag({ content: '@media not (prefers-reduced-motion) { :root { --ui-duration: 1s } }' });
	const leaving = await opacityAfterEscape();
	if (browserName === 'chromium') {
		expect(leaving).toBeGreaterThan(0);
		expect(leaving).toBeLessThan(1);
	} else {
		// Firefox and WebKit do not hold `display` for a transition out, so it goes at once.
		expect(leaving).toBeNull();
	}
	await expect(page.locator('dialog')).toHaveCount(0);

	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.getByRole('button', { name: 'Rename' }).click();
	expect(await opacityAfterEscape()).toBeNull();
});
