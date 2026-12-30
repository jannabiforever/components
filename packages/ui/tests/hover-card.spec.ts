import { expect, test, type Page } from '@playwright/test';

const link = (page: Page, name: string) => page.getByRole('link', { name, exact: true });
const card = (page: Page, name: string) => page.getByRole('group', { name: `About ${name}` });

test('opens after 700 ms and closes after 300 ms', async ({ page }) => {
	await page.clock.install({ time: 0 });
	await page.goto('/hover-card', { waitUntil: 'networkidle' });
	await page.clock.pauseAt(600_000);
	await link(page, '@svelte').hover();
	await page.clock.runFor(690);
	await expect(card(page, '@svelte')).toBeHidden();
	await page.clock.runFor(10);
	await expect(card(page, '@svelte')).toBeVisible();
	await page.mouse.move(700, 600);
	await page.clock.runFor(290);
	await expect(card(page, '@svelte')).toBeVisible();
	await page.clock.runFor(10);
	await expect(card(page, '@svelte')).toBeHidden();
});

test('a tooltip inside does not close the card', async ({ page }) => {
	await page.goto('/hover-card', { waitUntil: 'networkidle' });
	await link(page, '@svelte').hover();
	await page.getByRole('button', { name: 'Follow' }).hover();
	await expect(page.getByText('See its posts first')).toBeVisible();
	await page.waitForTimeout(400);
	await expect(card(page, '@svelte')).toBeVisible();
});

test('stays inside a small screen', async ({ page }) => {
	await page.setViewportSize({ width: 240, height: 400 });
	await page.goto('/hover-card', { waitUntil: 'networkidle' });
	await link(page, '@playwright').hover();
	await expect(card(page, '@playwright')).toBeVisible();
	const edges = () =>
		card(page, '@playwright').evaluate((node) => {
			const { left, right } = node.getBoundingClientRect();
			return left >= 8 && right <= innerWidth - 8;
		});
	await expect.poll(edges).toBe(true);
});
