import { expect, test, type Page } from '@playwright/test';

const list = (page: Page) => page.getByRole('listbox', { name: 'Focus on the list' });
const active = (page: Page) => list(page).locator('[data-active]');
const field = (page: Page) => page.getByRole('combobox');

test.beforeEach(async ({ page }) => {
	await page.goto('/list');
	await expect(async () => {
		await list(page).press('Home');
		await expect(active(page)).toHaveText('Apple', { timeout: 200 });
	}).toPass();
});

test('arrows pass over disabled options, and stop or wrap at the ends', async ({ page }) => {
	await page.keyboard.press('ArrowUp');
	await expect(active(page)).toHaveText('Apple');
	await page.keyboard.press('End');
	await expect(active(page)).toHaveText('허니듀');
	await page.keyboard.press('ArrowDown');
	await expect(active(page)).toHaveText('허니듀');

	await page.getByLabel('Wrap').check();
	await list(page).press('ArrowDown');
	await expect(active(page)).toHaveText('Apple');
});

test('assistive technology is told the active and chosen options', async ({ page }) => {
	const id = await active(page).getAttribute('id');
	await expect(list(page)).toHaveAttribute('aria-activedescendant', id ?? '');
	await page.keyboard.press('Enter');
	await expect(page.getByRole('option', { name: 'Apple', selected: true })).toHaveCount(1);
});

test('typing finds an option, with Space as a letter only during a search', async ({ page }) => {
	await page.keyboard.type('passion f');
	await expect(active(page)).toHaveText('Passion fruit');
	await expect(page.locator('output')).toHaveText('');

	await page.waitForTimeout(1100);
	await page.keyboard.press(' ');
	await expect(page.locator('output')).toHaveText('passion');
});

test('repeating a letter goes through the options that start with it', async ({ page }) => {
	for (const label of ['Banana', 'Blueberry', 'Banana']) {
		await page.keyboard.press('b');
		await expect(active(page)).toHaveText(label);
	}
});

test('single Korean letters find a syllable', async ({ page }) => {
	const type = (key: string) =>
		list(page).evaluate(
			(element, key) =>
				element.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })),
			key
		);
	for (const key of ['ㅎ', 'ㅓ', 'ㄴ', 'ㅣ']) await type(key);
	await expect(active(page)).toHaveText('허니듀');
});

test('shortcuts are left alone', async ({ page }) => {
	const prevented = await list(page).evaluate((element) =>
		(['ctrlKey', 'metaKey', 'altKey'] as const).map((modifier) => {
			const init = { key: 'b', [modifier]: true, bubbles: true, cancelable: true };
			return !element.dispatchEvent(new KeyboardEvent('keydown', init));
		})
	);
	expect(prevented).toEqual([false, false, false]);
	await expect(active(page)).toHaveText('Apple');
});

test('keys scroll the list and not the page', async ({ page }) => {
	await page.setViewportSize({ width: 600, height: 200 });
	await list(page).evaluate((element) => element.scrollIntoView());
	const before = await page.evaluate(() => scrollY);
	await page.keyboard.press('End');
	await expect(active(page)).toBeInViewport({ ratio: 0.9 });
	expect(await list(page).evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
	expect(await page.evaluate(() => scrollY)).toBe(before);
});

test('moving the pointer makes an option active, scrolling under it does not', async ({ page }) => {
	await page.mouse.move(0, 0);
	await page.getByRole('option', { name: 'Apricot' }).first().hover();
	await expect(active(page)).toHaveText('Apricot');
	// From here, the last option but one ends up under the pointer.
	await page.getByRole('option', { name: 'Apple' }).first().hover();
	await expect(active(page)).toHaveText('Apple');
	await page.keyboard.press('End');
	// WebKit reports a move by 0 pixels a little later.
	await page.waitForTimeout(300);
	await expect(active(page)).toHaveText('허니듀');
});

test('choosing with the pointer keeps focus on the list', async ({ page }) => {
	await page.getByRole('option', { name: 'Apricot' }).first().click();
	await expect(page.locator('output')).toHaveText('apricot');
	await expect(list(page)).toBeFocused();
	// Playwright waits for an enabled element, so a disabled one needs `force`.
	await list(page).press('End');
	await list(page).getByText('Cherry').click({ force: true });
	await expect(page.locator('output')).toHaveText('apricot');
});

test('a text field keeps letters, Home and End', async ({ page }) => {
	const found = page.getByRole('listbox', { name: 'text field' }).locator('[data-active]');
	await field(page).click();
	await page.keyboard.type('b');
	await expect(found).toHaveCount(0);
	await page.keyboard.press('ArrowDown');
	await expect(found).toHaveText('Banana');
	await page.keyboard.press('Home');
	await page.keyboard.type('blue');
	await expect(field(page)).toHaveValue('blueb');
	await expect(found).toHaveCount(0);
});

test('the active option stays active when the search changes around it', async ({ page }) => {
	const found = page.getByRole('listbox', { name: 'text field' }).locator('[data-active]');
	await field(page).press('End');
	await field(page).press('ArrowUp');
	await expect(found).toHaveText('허니듀');
	await field(page).fill('허');
	await expect(found).toHaveText('허니듀');
	await expect(field(page)).toHaveAttribute('aria-activedescendant', 'results-0');
});

test('keys are left to the input method while composing', async ({ page }) => {
	const found = page.getByRole('listbox', { name: 'text field' }).locator('[data-active]');
	const prevented = await field(page).evaluate((element) => {
		const init = { key: 'ArrowDown', isComposing: true, bubbles: true, cancelable: true };
		return !element.dispatchEvent(new KeyboardEvent('keydown', init));
	});
	expect(prevented).toBe(false);
	await expect(found).toHaveCount(0);
});
