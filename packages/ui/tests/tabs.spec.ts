import { expect, test, type Page } from '@playwright/test';

const list = (page: Page, name: string) => page.getByRole('tablist', { name, exact: true });

test.beforeEach(async ({ page }) => {
	await page.goto('/tabs', { waitUntil: 'networkidle' });
});

test('selecting a tab shows its panel and marks the tab', async ({ page }) => {
	const password = list(page, 'Default').getByRole('tab', { name: 'Password' });
	const background = () => password.evaluate((tab) => getComputedStyle(tab).backgroundColor);
	const before = await background();
	await password.click();
	await expect(page.getByText('Change your password here.').first()).toBeVisible();
	await expect(page.getByRole('tabpanel', { name: 'Password' }).first()).toBeVisible();
	await expect.poll(background).not.toBe(before);
});

test('a line stays under the selected tab', async ({ page }) => {
	const line = (name: string) =>
		list(page, 'Line')
			.getByRole('tab', { name })
			.evaluate((tab) => getComputedStyle(tab, '::after').content);
	expect(await line('Overview')).not.toBe('none');
	expect(await line('Reports')).toBe('none');
});

test('a vertical list sits beside its panel', async ({ page }) => {
	const tabs = await list(page, 'Vertical, filled').boundingBox();
	const panel = await page.getByRole('tabpanel', { name: 'Account' }).nth(1).boundingBox();
	expect(panel!.x).toBeGreaterThan(tabs!.x + tabs!.width);
	expect(Math.abs(panel!.y - tabs!.y)).toBeLessThan(2);
});

test('arrow keys follow the reading direction', async ({ page }) => {
	const tabs = list(page, 'الحساب').getByRole('tab');
	await tabs.first().focus();
	await page.keyboard.press('ArrowLeft');
	await expect(tabs.last()).toBeFocused();
	await expect(tabs.last()).toHaveAttribute('aria-selected', 'true');
});
