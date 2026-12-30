import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
	await page.goto('/avatar', { waitUntil: 'networkidle' });
});

test('initials stand in for a missing or failed picture', async ({ page }) => {
	await expect(page.getByRole('img', { name: 'Grace', exact: true }).first()).toHaveText('GH');
	await expect(page.getByRole('img', { name: 'Jungin' })).toHaveText('정인');
	await expect(page.getByRole('img', { name: 'Jungin' }).locator('img')).toBeHidden();
	await expect(page.getByRole('img', { name: 'Ada', exact: true }).first()).toHaveText('');
});

test('a badge has its own name', async ({ page }) => {
	await expect(page.getByRole('img', { name: 'Online' }).first()).toBeVisible();
	await expect(page.getByRole('img', { name: 'New' }).first()).toBeVisible();
});

test('avatars and the count take the size of their group', async ({ page }) => {
	for (const [size, width] of [
		['sm', 24],
		['default', 32],
		['lg', 40]
	] as const) {
		const parts = page.getByRole('group', { name: `Reviewers, ${size}` }).locator('> *');
		await expect(parts).toHaveCount(4);
		for (const part of await parts.all()) {
			const box = await part.boundingBox();
			// Firefox can be off by a rounding error.
			expect(box?.width).toBeCloseTo(width, 2);
			expect(box?.height).toBeCloseTo(width, 2);
		}
		const icon = page.getByRole('group', { name: `Members, ${size}` }).locator('> *').last();
		expect((await icon.boundingBox())?.width).toBeCloseTo(width, 2);
	}
});

test('an avatar next to a written name is not read', async ({ page }) => {
	const row = page.getByText('Ada Lovelace');
	await expect(row.getByRole('img')).toHaveCount(0);
});
