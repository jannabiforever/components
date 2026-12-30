import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
	await page.goto('/attachment');
	// Wait for hydration: the counter only moves once the page is live.
	await expect(async () => {
		await page.getByRole('button', { name: 'Open notes.txt' }).click();
		await expect(page.getByTestId('opened')).not.toHaveText('0', { timeout: 200 });
	}).toPass();
});

test('a click anywhere on the card opens it', async ({ page }) => {
	const before = Number(await page.getByTestId('opened').textContent());
	await page.getByTestId('trigger').click({ position: { x: 100, y: 20 } });
	await expect(page.getByTestId('opened')).toHaveText(String(before + 1));
	await expect(page.getByTestId('removed')).toHaveText('0');
});

test('an action on the card does not open it', async ({ page }) => {
	const before = await page.getByTestId('opened').textContent();
	await page.getByRole('button', { name: 'Remove notes.txt' }).click();
	await expect(page.getByTestId('removed')).toHaveText('1');
	await expect(page.getByTestId('opened')).toHaveText(before!);
});

test('the link trigger covers the card', async ({ page }) => {
	await page.getByTestId('link').click({ position: { x: 100, y: 20 } });
	await expect(page).toHaveURL(/#linked$/);
});

test('with keyboard "items", Tab skips the row and brings hidden items into view', async ({
	page
}) => {
	const row = page.getByTestId('items');
	await page.getByRole('link', { name: 'Open linked.txt' }).focus();
	await page.keyboard.press('Tab');
	await expect(page.getByRole('button', { name: 'Open one.svg' })).toBeFocused();
	for (const name of ['two', 'three', 'four', 'five', 'six']) {
		await page.keyboard.press('Tab');
		await page.keyboard.press('Tab');
		const open = page.getByRole('button', { name: `Open ${name}.svg` });
		await expect(open).toBeFocused();
		await expect(open).toBeInViewport({ ratio: 0.99 });
	}
	expect(await row.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
});

test('with keyboard "row", the row takes focus and the arrow keys scroll it', async ({ page }) => {
	const row = page.getByRole('group', { name: 'Files you can only look at' });
	await page.getByRole('button', { name: 'Remove six.svg' }).focus();
	await page.keyboard.press('Tab');
	await expect(row).toBeFocused();
	await page.keyboard.press('ArrowRight');
	await expect.poll(() => row.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
});

test('the title shimmers only while work is going on, and not with reduced motion', async ({
	page
}) => {
	const animation = (state: string) =>
		page
			.getByTestId(`state-${state}`)
			.getByText('quarterly-report.pdf')
			.evaluate((el) => getComputedStyle(el).animationName);

	for (const state of ['idle', 'error', 'done']) expect(await animation(state)).toBe('none');
	for (const state of ['uploading', 'processing']) expect(await animation(state)).toMatch(/shimmer/);

	await page.emulateMedia({ reducedMotion: 'reduce' });
	expect(await animation('uploading')).toBe('none');
});
