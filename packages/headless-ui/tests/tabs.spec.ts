import { expect, test, type Page } from '@playwright/test';

const tab = (page: Page, name: string) => page.getByRole('tab', { name });
const panel = (page: Page) => page.getByRole('tabpanel');

async function expectSelected(page: Page, name: string) {
	await expect(page.getByRole('tab', { selected: true })).toHaveText(name);
	await expect(panel(page)).toHaveCount(1);
	await expect(panel(page)).toHaveAccessibleName(name);
}

test.beforeEach(async ({ page }) => {
	await page.goto('/tabs', { waitUntil: 'networkidle' });
});

// The tabs are account, password (disabled), billing and team.

test('a click selects, and a disabled tab ignores it', async ({ page }) => {
	await expectSelected(page, 'account');
	await tab(page, 'team').click();
	await expectSelected(page, 'team');
	await tab(page, 'password').click({ force: true });
	await expectSelected(page, 'team');
});

test('each tab and its panel point at each other', async ({ page }) => {
	const id = await panel(page).getAttribute('id');
	await expect(tab(page, 'account')).toHaveAttribute('aria-controls', id!);
});

test('automatic: arrow keys select as they move', async ({ page }) => {
	await tab(page, 'account').focus();
	await page.keyboard.press('ArrowRight');
	await expect(tab(page, 'billing')).toBeFocused();
	await expectSelected(page, 'billing');
});

test('manual: arrow keys only move, and Enter or Space selects', async ({ page }) => {
	await page.getByLabel('Activation').selectOption('manual');
	for (const [key, name] of [
		['Enter', 'billing'],
		['Space', 'team']
	] as const) {
		const before = await page.locator('output').innerText();
		await tab(page, before).focus();
		await page.keyboard.press('ArrowRight');
		await expect(tab(page, name)).toBeFocused();
		await expectSelected(page, before);
		await page.keyboard.press(key);
		await expectSelected(page, name);
	}
});

test('focus alone does not select', async ({ page }) => {
	await tab(page, 'team').focus();
	await expectSelected(page, 'account');
});

test('Tab goes from the selected tab into the panel', async ({ page }) => {
	await tab(page, 'team').click();
	await tab(page, 'team').focus();
	await page.keyboard.press('Tab');
	await expect(panel(page)).toBeFocused();
	await page.keyboard.press('Shift+Tab');
	await expect(tab(page, 'team')).toBeFocused();
});

test('a reachable disabled tab takes focus but is never selected', async ({ page }) => {
	await page.getByLabel('Disabled tabs').selectOption('reach');
	await tab(page, 'account').focus();
	await page.keyboard.press('ArrowRight');
	await expect(tab(page, 'password')).toBeFocused();
	await expect(tab(page, 'password')).toBeDisabled();
	await page.keyboard.press('Enter');
	await expectSelected(page, 'account');
});

test('vertical tabs use up and down', async ({ page }) => {
	await page.getByLabel('Orientation').selectOption('vertical');
	await expect(page.getByRole('tablist')).toHaveAttribute('aria-orientation', 'vertical');
	await tab(page, 'account').focus();
	await page.keyboard.press('ArrowDown');
	await expectSelected(page, 'billing');
});

test('inactive: unmount loses typed text, keep does not', async ({ page }) => {
	const typeAndReturn = async () => {
		await page.getByLabel('Note for account').fill('hello');
		await tab(page, 'team').click();
		await tab(page, 'account').click();
	};
	await typeAndReturn();
	await expect(page.getByLabel('Note for account')).toHaveValue('');
	await page.getByLabel('Keep inactive panels').check();
	await typeAndReturn();
	await expect(page.getByLabel('Note for account')).toHaveValue('hello');
});

test('the app can select, and the group stays reachable when the selected tab goes', async ({
	page
}) => {
	await page.getByRole('button', { name: 'Select team' }).click();
	await expectSelected(page, 'team');
	await tab(page, 'billing').click();
	await page.getByLabel('Show billing').uncheck();
	await expect(page.getByRole('tab', { selected: true })).toHaveCount(0);
	await expect(page.getByRole('tablist').locator('[tabindex="0"]')).toHaveText('account');
});
