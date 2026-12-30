import { expect, test, type Page } from '@playwright/test';

const item = (page: Page, name: string) =>
	page.getByRole('toolbar').getByRole('button', { name, exact: true, includeHidden: true });
const choose = (page: Page, label: string, option: string) =>
	page.getByLabel(label, { exact: true }).selectOption(option);

async function pressKeys(page: Page, ...keys: string[]) {
	for (const key of keys) await page.keyboard.press(key);
}

/** The items Tab can stop at. There must always be exactly one. */
const stops = (page: Page) => page.getByRole('toolbar').locator('[tabindex="0"]');

test.beforeEach(async ({ page }) => {
	await page.goto('/roving', { waitUntil: 'networkidle' });
});

// The items are A, B (disabled), C (current), D and a text field.

test('Tab enters at the current item and leaves the group', async ({ page }) => {
	await page.getByRole('button', { name: 'Before' }).focus();
	await pressKeys(page, 'Tab');
	await expect(item(page, 'C')).toBeFocused();
	await pressKeys(page, 'Tab');
	await expect(page.getByRole('button', { name: 'After' })).toBeFocused();
	await pressKeys(page, 'Shift+Tab');
	await expect(item(page, 'C')).toBeFocused();
	await pressKeys(page, 'ArrowRight', 'Shift+Tab');
	await expect(page.getByRole('button', { name: 'Before' })).toBeFocused();
});

test('arrows move, pass over disabled items and wrap', async ({ page }) => {
	await item(page, 'C').focus();
	await pressKeys(page, 'ArrowLeft');
	await expect(item(page, 'A')).toBeFocused();
	await pressKeys(page, 'ArrowLeft');
	await expect(page.getByLabel('Text')).toBeFocused();
	await expect(page.locator('output')).toHaveText('A');
});

test('Home and End go to the ends', async ({ page }) => {
	await item(page, 'C').focus();
	await pressKeys(page, 'Home');
	await expect(item(page, 'A')).toBeFocused();
	await pressKeys(page, 'End');
	await expect(page.getByLabel('Text')).toBeFocused();
});

test('ends: stop', async ({ page }) => {
	await choose(page, 'Ends', 'stop');
	await item(page, 'A').focus();
	await pressKeys(page, 'ArrowLeft');
	await expect(item(page, 'A')).toBeFocused();
	await expect(page.locator('output')).toHaveText('');
});

test('disabledItems: reach', async ({ page }) => {
	await choose(page, 'Disabled items', 'reach');
	await item(page, 'C').focus();
	await pressKeys(page, 'ArrowLeft');
	await expect(item(page, 'B')).toBeFocused();
});

test('axis: vertical leaves left and right alone', async ({ page }) => {
	await choose(page, 'Axis', 'vertical');
	await item(page, 'C').focus();
	await pressKeys(page, 'ArrowRight');
	await expect(item(page, 'C')).toBeFocused();
	await pressKeys(page, 'ArrowDown');
	await expect(item(page, 'D')).toBeFocused();
});

test('left and right swap in a right-to-left group', async ({ page }) => {
	await page.getByLabel('Right to left').check();
	await item(page, 'C').focus();
	await pressKeys(page, 'ArrowLeft');
	await expect(item(page, 'D')).toBeFocused();
});

test('keys with a modifier are left alone', async ({ page }) => {
	await item(page, 'C').focus();
	await pressKeys(page, 'Shift+ArrowRight', 'Control+ArrowRight');
	await expect(item(page, 'C')).toBeFocused();
});

test('a text field in the group keeps its arrow keys', async ({ page }) => {
	await page.getByLabel('Text').focus();
	await pressKeys(page, 'ArrowLeft', 'Home');
	await expect(page.getByLabel('Text')).toBeFocused();
});

test('entry decides the tab stop after focus leaves', async ({ page }) => {
	for (const [entry, expected] of [
		['current', 'C'],
		['last-focused', 'D']
	] as const) {
		await choose(page, 'Entry', entry);
		await item(page, 'D').focus();
		await expect(stops(page)).toHaveText('D');
		await page.getByRole('button', { name: 'After' }).focus();
		await expect(stops(page)).toHaveText(expected);
	}
});

test('the tab stop moves off an item that is disabled or removed', async ({ page }) => {
	await page.getByLabel('Disabled', { exact: true }).fill('C');
	await expect(stops(page)).toHaveText('A');
	await page.getByRole('button', { name: 'Remove first' }).click();
	await expect(stops(page)).toHaveText('B');
});

test('hidden items are passed over', async ({ page }) => {
	await page.getByLabel('Hidden').fill('D');
	await item(page, 'C').focus();
	await pressKeys(page, 'ArrowRight');
	await expect(page.getByLabel('Text')).toBeFocused();
});

test('moving follows the document after items are reordered', async ({ page }) => {
	await page.getByRole('button', { name: 'Reverse' }).click();
	await item(page, 'C').focus();
	await pressKeys(page, 'ArrowLeft');
	await expect(item(page, 'D')).toBeFocused();
});
