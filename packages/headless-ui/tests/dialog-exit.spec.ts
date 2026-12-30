import { expect, test, type Page } from '@playwright/test';

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });

test.beforeEach(async ({ page }) => {
	await page.goto('/dialog/exit', { waitUntil: 'networkidle' });
});

test('a closed dialog stays until its transition ends, and nothing else waits', async ({
	page,
	browserName
}) => {
	await button(page, 'open').click();
	await expect(page.locator('dialog')).toHaveCSS('opacity', '1');
	const leaving = await page.evaluate(async () => {
		const dialog = document.querySelector('dialog')!;
		dialog.dispatchEvent(new Event('cancel', { cancelable: true }));
		await new Promise((resolve) => setTimeout(resolve, 100));
		return {
			open: dialog.open,
			seen: dialog.checkVisibility() && getComputedStyle(dialog).opacity,
			title: document.getElementById(dialog.getAttribute('aria-labelledby')!)?.textContent,
			focus: document.activeElement?.textContent,
			log: document.querySelector('#log')?.textContent?.trim()
		};
	});
	expect(leaving).toMatchObject({ open: false, focus: 'open', log: 'closed' });
	if (browserName === 'chromium') {
		expect(leaving.title).toBe('opened 1');
		expect(Number(leaving.seen)).toBeGreaterThan(0);
		expect(Number(leaving.seen)).toBeLessThan(1);
	} else {
		// Firefox and WebKit do not hold `display` for a transition out, so it goes at once.
		expect(leaving.seen).toBe(false);
	}
	await expect(page.locator('dialog')).toHaveCount(0);
});

test('opening again while the last one leaves', async ({ page }) => {
	await button(page, 'open').click();
	await expect(page.locator('dialog')).toHaveCSS('opacity', '1');
	await page.keyboard.press('Escape');
	await button(page, 'open').click({ force: true });
	await expect(page.locator('dialog')).toHaveCount(1);
	await expect(page.getByRole('dialog', { name: 'opened 2' })).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(page.locator('dialog')).toHaveCount(0);
	await expect(page.locator('#log')).toHaveText('closed closed');
});

test('removing the owner of a dialog that is leaving', async ({ page }) => {
	const errors: Error[] = [];
	page.on('pageerror', (error) => errors.push(error));
	await button(page, 'open').click();
	await expect(page.locator('dialog')).toHaveCSS('opacity', '1');
	await page.keyboard.press('Escape');
	await button(page, 'remove owner').click({ force: true });
	await expect(button(page, 'open')).toHaveCount(0);
	await expect(page.locator('dialog')).toHaveCount(0);
	expect(errors).toEqual([]);
});
