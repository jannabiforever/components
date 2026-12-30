import { expect, test, type Page } from '@playwright/test';

type Kind = 'one' | 'optional' | 'many';
const item = (page: Page, kind: Kind, name: string) =>
	page.getByRole('group', { name: kind }).getByRole('button', { name });

/** Checks both the value and what assistive technology is told. */
async function expectOn(page: Page, kind: Kind, value: string, names: readonly string[]) {
	await expect(page.getByLabel(`${kind} value`)).toHaveText(value);
	const on = page.getByRole('group', { name: kind }).getByRole('button', { pressed: true });
	await expect(on).toHaveText([...names]);
}

test.beforeEach(async ({ page }) => {
	await page.goto('/toggle-group', { waitUntil: 'networkidle' });
});

// The items of each group are a, b (disabled), c and d.

test('one: a press moves the choice, and cannot remove it', async ({ page }) => {
	await expectOn(page, 'one', '"a"', ['a']);
	await item(page, 'one', 'c').click();
	await expectOn(page, 'one', '"c"', ['c']);
	await item(page, 'one', 'c').click();
	await expectOn(page, 'one', '"c"', ['c']);
});

test('optional: a second press turns the item off', async ({ page }) => {
	await expectOn(page, 'optional', 'undefined', []);
	await item(page, 'optional', 'c').click();
	await item(page, 'optional', 'd').click();
	await expectOn(page, 'optional', '"d"', ['d']);
	await item(page, 'optional', 'd').click();
	await expectOn(page, 'optional', 'undefined', []);
});

test('many: each item turns on and off by itself', async ({ page }) => {
	await item(page, 'many', 'a').click();
	await expectOn(page, 'many', '["c","a"]', ['a', 'c']);
	await item(page, 'many', 'c').click();
	await expectOn(page, 'many', '["a"]', ['a']);
	await page.getByRole('button', { name: 'Turn on a and d' }).click();
	await expectOn(page, 'many', '["a","d"]', ['a', 'd']);
});

test('arrow keys only move, and Enter or Space toggles', async ({ page }) => {
	await item(page, 'many', 'a').focus();
	await page.keyboard.press('ArrowRight');
	await expect(item(page, 'many', 'c')).toBeFocused();
	await expectOn(page, 'many', '["c"]', ['c']);
	await page.keyboard.press('Enter');
	await expectOn(page, 'many', '[]', []);
	await page.keyboard.press('End');
	await page.keyboard.press('Space');
	await expectOn(page, 'many', '["d"]', ['d']);
	await page.keyboard.press('ArrowRight');
	await expect(item(page, 'many', 'a')).toBeFocused();
});

test('Tab enters at the item that is on, then returns to where focus was', async ({ page }) => {
	await item(page, 'optional', 'd').focus();
	await page.keyboard.press('Tab');
	await expect(item(page, 'many', 'c')).toBeFocused();
	await page.keyboard.press('ArrowRight');
	await page.keyboard.press('Shift+Tab');
	await expect(item(page, 'optional', 'd')).toBeFocused();
	await page.keyboard.press('Tab');
	await expect(item(page, 'many', 'd')).toBeFocused();
});

test('a disabled item never toggles, whether or not it can be reached', async ({ page }) => {
	await item(page, 'many', 'b').click({ force: true });
	await expectOn(page, 'many', '["c"]', ['c']);

	await page.getByLabel('Disabled items').selectOption('reach');
	await item(page, 'many', 'a').focus();
	await page.keyboard.press('ArrowRight');
	await expect(item(page, 'many', 'b')).toBeFocused();
	await expect(item(page, 'many', 'b')).toBeDisabled();
	await page.keyboard.press('Enter');
	await item(page, 'many', 'b').click({ force: true });
	await expectOn(page, 'many', '["c"]', ['c']);
});

test('the whole group can be disabled, and keeps what is on', async ({ page }) => {
	await page.getByLabel('Disable all').check();
	for (const name of ['a', 'b', 'c', 'd']) await expect(item(page, 'many', name)).toBeDisabled();
	await item(page, 'many', 'a').click({ force: true });
	await expectOn(page, 'many', '["c"]', ['c']);
});

test('a vertical group uses up and down', async ({ page }) => {
	await page.getByLabel('Orientation').selectOption('vertical');
	await item(page, 'one', 'a').focus();
	await page.keyboard.press('ArrowRight');
	await expect(item(page, 'one', 'a')).toBeFocused();
	await page.keyboard.press('ArrowDown');
	await expect(item(page, 'one', 'c')).toBeFocused();
});
