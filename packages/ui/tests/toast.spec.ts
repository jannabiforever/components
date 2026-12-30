import { expect, test, type Page } from '@playwright/test';

const region = (page: Page) => page.getByRole('region', { name: 'Notifications' });
const toasts = (page: Page) => region(page).getByRole('listitem');
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });

test.beforeEach(async ({ page }) => {
	await page.goto('/toast', { waitUntil: 'networkidle' });
});

test('an action runs and closes the toast', async ({ page }) => {
	await button(page, 'Delete a file').click();
	await expect(page.locator('output')).toHaveText('2');
	await button(page, 'Undo').click();
	await expect(page.locator('output')).toHaveText('3');
	await expect(toasts(page)).toHaveCount(0);
});

test('a promise turns from loading into an error with a way to retry', async ({ page }) => {
	await button(page, 'Save offline').click();
	await expect(toasts(page)).toContainText(['Saving']);
	await button(page, 'Try again').click();
	await expect(toasts(page)).toContainText(['Saved notes.txt']);
});

test('sits at the chosen edge, with the newest nearest to it', async ({ page }) => {
	const place = async (title: string) => {
		const box = await toasts(page).filter({ hasText: title }).boundingBox();
		return { left: box!.x < 100, right: box!.x + box!.width > 1180, y: box!.y };
	};
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await button(page, 'error').click();
	await button(page, 'warning').click();
	expect(await place('error')).toMatchObject({ left: false, right: true });
	expect((await place('warning')).y).toBeGreaterThan((await place('error')).y);

	await page.getByLabel('Position').selectOption('top-end');
	expect((await place('warning')).y).toBeLessThan((await place('error')).y);
	await page.getByLabel('Direction').selectOption('rtl');
	expect(await place('error')).toMatchObject({ left: true, right: false });
	await page.getByLabel('Position').selectOption('top');
	expect(await place('error')).toMatchObject({ left: false, right: false });
});

test('covers nothing beside the toasts, and nothing when empty', async ({ page }) => {
	await button(page, 'error').click();
	const box = (await region(page).boundingBox())!;
	const hit = () =>
		page.evaluate(
			([x, y]) => !!document.elementFromPoint(x!, y!)?.closest('.ui-toasts'),
			[box.x + 4, box.y + box.height / 2]
		);
	expect(await hit()).toBe(false);
	await button(page, 'Close').click();
	await expect(toasts(page)).toHaveCount(0);
	expect(await hit()).toBe(false);
});

test('works above an open dialog, which stays open', async ({ page }) => {
	await button(page, 'Open dialog').click();
	const dialog = page.getByRole('dialog', { name: 'Toasts stay usable' });
	await dialog.getByRole('button', { name: 'Delete a file' }).click();
	await button(page, 'Undo').click();
	await expect(page.locator('output')).toHaveText('3');
	await expect(dialog).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(dialog).toHaveCount(0);
});

test('slides, and not at all with reduced motion', async ({ page }) => {
	await page.addStyleTag({
		content: '@media not (prefers-reduced-motion) { :root { --ui-duration: 0.8s } }'
	});
	const opacity = () =>
		page.locator('.ui-toasts .slot').evaluate((slot) => Number(getComputedStyle(slot).opacity));
	await button(page, 'error').click();
	expect(await opacity()).toBeLessThan(1);
	await expect.poll(opacity).toBe(1);
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await button(page, 'Close').click();
	await expect(toasts(page)).toHaveCount(0);
	await button(page, 'Save').click();
	expect(await opacity()).toBe(1);
	await expect(page.locator('.ui-toast-spinner')).toHaveCSS('animation-name', 'none');
});

test('fits a small screen, and scrolls when there is too much', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	for (let i = 0; i < 3; i++) await button(page, 'Delete a file').click();
	await page.setViewportSize({ width: 320, height: 200 });
	const box = (await region(page).boundingBox())!;
	expect(box).toMatchObject({ x: 0, y: 0, width: 320, height: 200 });
	await button(page, 'Undo').last().click();
	await expect(toasts(page)).toHaveCount(2);
});
