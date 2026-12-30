import { expect, test } from '@playwright/test';

test.beforeEach(({ page }) => page.goto('/empty'));

test('the title is a heading only when it has a level', async ({ page }) => {
	await expect(page.getByRole('heading', { name: 'No projects yet', level: 2 })).toBeVisible();
	await expect(page.getByText('No files', { exact: true })).toBeVisible();
	await expect(page.getByRole('heading', { name: 'No files' })).toHaveCount(0);
});

test('the icon square stands out from the background in every variant', async ({ page }) => {
	for (const variant of ['default', 'outline', 'muted']) {
		const [square, behind] = await page.getByTestId(variant).evaluate((empty) => {
			const background = (element: Element) => getComputedStyle(element).backgroundColor;
			const own = background(empty);
			return [
				background(empty.querySelector('[data-variant="icon"]')!),
				own === 'rgba(0, 0, 0, 0)' ? background(document.body) : own
			];
		});
		expect(square, variant).not.toBe(behind);
	}
});

test('only the outline variant has a border', async ({ page }) => {
	await expect(page.getByTestId('outline')).toHaveCSS('border-top-style', 'dashed');
	await expect(page.getByTestId('default')).toHaveCSS('border-top-style', 'none');
});

test('a long word does not overflow a narrow screen', async ({ page }) => {
	await page.setViewportSize({ width: 240, height: 600 });
	const empty = page.getByTestId('outline');
	await empty.getByText('No files').evaluate((title) => (title.textContent = 'x'.repeat(200)));
	expect(await empty.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true);
	expect(
		await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)
	).toBe(true);
});
