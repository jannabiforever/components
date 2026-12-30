import { expect, test } from '@playwright/test';

test('only the region around it announces loading', async ({ page }) => {
	await page.goto('/skeleton');
	const profile = page.getByRole('region', { name: 'Profile' });
	await expect(profile).toHaveAttribute('aria-busy', 'true');
	await expect(page.getByTestId('avatar')).toHaveAttribute('aria-hidden', 'true');
	await expect(page.getByRole('status')).toHaveText('Loading profile…');

	// Retried, because a click before hydration does nothing.
	await expect(async () => {
		await page.getByRole('button', { name: 'Finish loading' }).click({ timeout: 500 });
		await expect(page.getByRole('status')).toHaveText('Profile loaded', { timeout: 500 });
	}).toPass();
	await expect(profile).toHaveAttribute('aria-busy', 'false');
	await expect(page.getByTestId('avatar')).toHaveCount(0);
});

test('its size and shape come from style', async ({ page }) => {
	await page.goto('/skeleton');
	const avatar = page.getByTestId('avatar');
	expect(await avatar.boundingBox()).toMatchObject({ width: 48, height: 48 });
	await expect(avatar).toHaveCSS('border-radius', '50%');
	const image = (await page.getByTestId('image').boundingBox())!;
	expect(image.width / image.height).toBeCloseTo(16 / 9, 1);
});

test('it pulses, and holds still under reduced motion', async ({ page }) => {
	const animations = () => page.getByTestId('avatar').evaluate((element) => element.getAnimations().length);
	await page.emulateMedia({ reducedMotion: 'no-preference' });
	await page.goto('/skeleton');
	expect(await animations()).toBe(1);
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await expect.poll(animations).toBe(0);
	await expect(page.getByTestId('avatar')).toHaveCSS('opacity', '1');
});

test('it stays visible in forced colours mode', async ({ page }) => {
	await page.emulateMedia({ forcedColors: 'active' });
	await page.goto('/skeleton');
	const { line, width, behind } = await page.getByTestId('avatar').evaluate((element) => ({
		line: getComputedStyle(element).borderTopColor,
		width: getComputedStyle(element).borderTopWidth,
		behind: getComputedStyle(document.body).backgroundColor
	}));
	expect(width).toBe('1px');
	expect(line).not.toBe(behind);
});
