import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
	await page.goto('/label');
});

test('names the control it points at, and a click focuses it', async ({ page }) => {
	const input = page.getByRole('textbox', { name: 'Email', exact: true });
	await page.getByText('Email', { exact: true }).click();
	await expect(input).toBeFocused();
});

test('a click checks the checkbox, beside it or inside', async ({ page }) => {
	for (const name of ['Accept terms and conditions', 'Send me news']) {
		await page.getByText(name).click();
		await expect(page.getByRole('checkbox', { name })).toBeChecked();
	}
});

test('empty space beside the text does not click the control', async ({ page }) => {
	const label = page.getByText('Email', { exact: true });
	const parent = label.locator('..');
	const [labelBox, parentBox] = [await label.boundingBox(), await parent.boundingBox()];
	expect(labelBox!.width).toBeLessThan(parentBox!.width / 2);
});

test('a double click does not select the text', async ({ page }) => {
	await page.getByText('Accept terms and conditions').dblclick();
	expect(await page.evaluate(() => getSelection()?.toString())).toBe('');
});

test('dims for a disabled control, by the prop or by the control inside', async ({ page }) => {
	const color = (text: string) =>
		page.getByText(text).evaluate((label) => getComputedStyle(label).color);
	const normal = await color('Send me news');
	const beside = await color('Disabled beside');
	expect(beside).not.toBe(normal);
	expect(await color('Disabled inside')).toBe(beside);
});
