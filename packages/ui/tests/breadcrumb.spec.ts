import { expect, test } from '@playwright/test';

test.beforeEach(({ page }) => page.goto('/breadcrumb'));

test('is a named landmark whose list skips the separators', async ({ page }) => {
	await expect(page.getByRole('navigation', { name: 'Basic' })).toMatchAriaSnapshot(`
		- navigation "Basic":
		  - list:
		    - /children: equal
		    - listitem:
		      - link "Home"
		    - listitem:
		      - link "Components"
		    - listitem: Breadcrumb
	`.replaceAll('\t', ''));
});

test('the current page is marked and is not a link', async ({ page }) => {
	const nav = page.getByRole('navigation', { name: 'Basic' });
	await expect(nav.locator('[aria-current]')).toHaveText('Breadcrumb');
	await expect(nav.locator('[aria-current]')).toHaveAttribute('aria-current', 'page');
	await expect(nav.getByRole('link', { name: 'Breadcrumb' })).toHaveCount(0);
});

test('a custom separator replaces the chevron', async ({ page }) => {
	const separator = page.getByRole('navigation', { name: 'Custom separator' }).locator('li[aria-hidden]');
	await expect(separator).toHaveText('/');
	await expect(separator.locator('svg')).toHaveCount(0);
});

test('the ellipsis names the button around it', async ({ page }) => {
	const nav = page.getByRole('navigation', { name: 'Collapsed' });
	const button = nav.getByRole('button', { name: 'Show hidden pages' });
	await expect(button).toBeVisible();
	// Retried, because a press before hydration does nothing.
	await expect(async () => {
		if (await button.isVisible()) await button.click();
		await expect(nav.getByRole('link', { name: 'Tokens' })).toBeFocused({ timeout: 500 });
	}).toPass();
});

test('the chevron points the way the text runs', async ({ page }) => {
	const chevron = (name: string) =>
		page.getByRole('navigation', { name }).locator('li[aria-hidden] > span').first();
	await expect(chevron('Basic')).toHaveCSS('transform', 'none');
	await expect(chevron('مسار التنقل')).toHaveCSS('transform', 'matrix(-1, 0, 0, 1, 0, 0)');
});

test('a long name wraps instead of overflowing', async ({ page }) => {
	const list = page.getByRole('navigation', { name: 'Narrow' }).getByRole('list');
	expect(await list.evaluate((element) => element.scrollWidth - element.clientWidth)).toBe(0);
});
