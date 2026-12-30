import { expect, test, type Locator } from '@playwright/test';

test.beforeEach(async ({ page }) => {
	await page.goto('/input-group', { waitUntil: 'networkidle' });
});

const box = async (target: Locator) => (await target.boundingBox())!;

test('pressing an addon focuses the control', async ({ page }) => {
	await page.getByTestId('search-icon').click();
	await expect(page.getByLabel('Search')).toBeFocused();
});

test('pressing an addon does not blur a control that has focus', async ({ page }) => {
	const input = page.getByLabel('Search');
	await input.fill('abc');
	await page.getByText('3 letters').click();
	await expect(input).toBeFocused();
	await expect(page.getByTestId('blurs')).toHaveText('0');
});

test('pressing a button in an addon runs it, and focuses no control', async ({ page }) => {
	const input = page.getByLabel('Search');
	await input.fill('abc');
	await input.blur();
	await page.getByRole('button', { name: 'Clear' }).click();
	await expect(input).toHaveValue('');
	await expect(input).not.toBeFocused();
});

test('a right click on an addon is left to the browser', async ({ page }) => {
	await page.getByTestId('search-icon').click({ button: 'right' });
	await expect(page.getByLabel('Search')).not.toBeFocused();
});

test('press="none" leaves the text selectable', async ({ page }) => {
	const selected = () => page.evaluate(() => getSelection()?.toString().trim());
	await page.getByText('https://').dblclick();
	expect(await selected()).not.toBe('');
	await expect(page.getByLabel('Website')).not.toBeFocused();
	await page.evaluate(() => getSelection()?.removeAllRanges());
	await page.getByText('.com').dblclick();
	expect(await selected()).toBe('');
	await expect(page.getByLabel('Website')).toBeFocused();
});

test('a disabled control is not focused, and its button still looks and works as usual', async ({ page }) => {
	await page.getByLabel('Disable the next one').check();
	const group = page.getByTestId('link');
	await group.locator('svg').click();
	await expect(page.getByLabel('Link')).not.toBeFocused();
	await expect(page.getByLabel('Link')).toHaveCSS('opacity', '0.5');
	const addon = (index: number) => group.locator('[data-align]').nth(index);
	await expect(addon(0)).toHaveCSS('opacity', '0.5');
	await expect(addon(1)).toHaveCSS('opacity', '1');
});

test('the group shows the focus of its control, not of its buttons', async ({ page }) => {
	const group = page.getByTestId('search');
	await page.getByLabel('Search').focus();
	await expect(group).toHaveCSS('outline-style', 'solid');
	await expect(page.getByLabel('Search')).toHaveCSS('outline-style', 'none');
	await expect(page.getByLabel('Search')).toHaveCSS('border-top-width', '0px');
	// Not with Tab: Safari on a Mac skips buttons unless a system setting is on.
	await page.getByRole('button', { name: 'Clear' }).focus();
	await expect(group).toHaveCSS('outline-style', 'none');
});

test('a Field names the control and marks the group invalid', async ({ page }) => {
	const input = page.getByRole('spinbutton', { name: 'Price' });
	const group = page.getByTestId('price');
	const colour = () => group.evaluate((element) => getComputedStyle(element).borderTopColor);
	await expect(input).toHaveAttribute('aria-invalid', 'true');
	const invalid = await colour();
	await input.fill('12.5');
	await expect(page.getByTestId('price-value')).toHaveText('12.5');
	await expect(input).not.toHaveAttribute('aria-invalid', 'true');
	await expect.poll(colour).not.toBe(invalid);
	await input.fill('');
	await expect(page.getByTestId('price-value')).toHaveText('null');
});

test('align decides the place, not the markup', async ({ page }) => {
	const group = page.getByTestId('message');
	const top = await box(group.locator('[data-align="block-start"]'));
	const control = await box(page.getByLabel('Message'));
	const bottom = await box(group.locator('[data-align="block-end"]'));
	expect(top.y + top.height).toBeLessThanOrEqual(control.y + 0.5);
	expect(control.y + control.height).toBeLessThanOrEqual(bottom.y + 0.5);
	expect(control.width).toBeCloseTo((await box(group)).width - 2, 0);
});

test('one line is as tall as a button, and mirrors right to left', async ({ page }) => {
	for (const id of ['search', 'website', 'price', 'link', 'custom', 'rtl'])
		expect((await box(page.getByTestId(id))).height, id).toBeCloseTo(36, 0);
	const rtl = page.getByTestId('rtl');
	expect((await box(rtl.locator('svg'))).x).toBeGreaterThan((await box(rtl.getByRole('button'))).x);
});

test('a control of your own can join', async ({ page }) => {
	const custom = page.getByRole('textbox', { name: 'Custom' });
	await page.getByText('To', { exact: true }).click();
	await expect(custom).toBeFocused();
	await expect(page.getByTestId('custom')).toHaveCSS('outline-style', 'solid');
});

test('the textarea leaves its box and focus outline to the group', async ({ page }) => {
	const control = page.getByLabel('Message');
	await control.focus();
	await expect(control).toHaveCSS('border-top-width', '0px');
	await expect(control).toHaveCSS('outline-style', 'none');
	await expect(control).toHaveCSS('padding-top', '8px');
	await expect(page.getByTestId('message')).toHaveCSS('outline-style', 'solid');
});
