import { expect, test, type Page } from '@playwright/test';

const field = (page: Page, name: string) => page.getByRole('combobox', { name, exact: true });
const list = (page: Page) => page.getByRole('listbox');
// Inside the list, because the theme menu of the page has options too.
const options = (page: Page) => list(page).getByRole('option');
const active = (page: Page) => page.locator('[role=option][data-active]');

test.beforeEach(async ({ page }) => {
	await page.goto('/combobox', { waitUntil: 'networkidle' });
	// Hydrated once an arrow key opens the list.
	await expect(async () => {
		await field(page, 'Year').press('ArrowDown');
		await expect(list(page)).toBeVisible({ timeout: 200 });
	}).toPass();
	await page.keyboard.press('Escape');
	await expect(list(page)).toHaveCount(0);
});

test('typing searches, and Enter chooses the first match', async ({ page }) => {
	const fruit = field(page, 'Fruit');
	await fruit.click();
	await expect(page.getByRole('listbox', { name: 'Fruit' })).toBeVisible();
	await expect(options(page)).toHaveCount(5);
	await expect(active(page)).toHaveCount(0);
	await page.keyboard.type('ap');
	await expect(options(page)).toHaveText(['Apple', 'Apricot']);
	await expect(active(page)).toHaveText('Apple');
	await expect(fruit).toHaveAttribute('aria-activedescendant', (await active(page).getAttribute('id')) ?? '');
	await page.keyboard.press('ArrowDown');
	await page.keyboard.press('Enter');
	await expect(fruit).toHaveValue('Apricot');
	await expect(list(page)).toHaveCount(0);
	await expect(fruit).toBeFocused();
	await expect(page.getByTestId('changes')).toHaveText('1');
});

test('clicking an option chooses it and keeps focus in the field', async ({ page }) => {
	const fruit = field(page, 'Fruit');
	await fruit.click();
	await options(page).getByText('Cherry').click();
	await expect(list(page)).toBeVisible();
	await options(page).getByText('Banana').click();
	await expect(fruit).toHaveValue('Banana');
	await expect(list(page)).toHaveCount(0);
	await expect(fruit).toBeFocused();
});

test('text that was not chosen never stays', async ({ page }) => {
	const year = field(page, 'Year');
	const leave = {
		escape: () => page.keyboard.press('Escape'),
		tab: () => page.keyboard.press('Tab'),
		outside: () => page.getByRole('heading', { name: 'Combobox' }).click()
	};
	for (const close of Object.values(leave)) {
		await year.click();
		await page.keyboard.type('19');
		await expect(year).toHaveValue('19');
		await close();
		await expect(list(page)).toHaveCount(0);
		await expect(year).toHaveValue('2020');
	}
});

test('Tab goes to the next field, not into the list', async ({ page }) => {
	await field(page, 'Year').click();
	await expect(list(page)).toBeVisible();
	await page.keyboard.press('Tab');
	await expect(field(page, 'Repository')).toBeFocused();
	await expect(list(page)).toHaveCount(0);
});

test('a click in the open field keeps the search', async ({ page }) => {
	const fruit = field(page, 'Fruit');
	await fruit.click();
	await page.keyboard.type('ap');
	await fruit.click();
	await expect(fruit).toHaveValue('ap');
	await expect(options(page)).toHaveCount(2);
});

test('the list opens scrolled to the chosen option', async ({ page }) => {
	await field(page, 'Year').click();
	await expect(active(page)).toHaveText('2020');
	await expect(active(page)).toBeInViewport({ ratio: 1 });
	await page.keyboard.press('Alt+ArrowUp');
	await expect(list(page)).toHaveCount(0);
	await page.keyboard.press('ArrowUp');
	await expect(active(page)).toHaveText('2020');
});

test('without a highlight, Enter on a search does nothing', async ({ page }) => {
	const year = field(page, 'Year');
	await year.click();
	await page.keyboard.type('195');
	await expect(options(page)).toHaveCount(10);
	await expect(active(page)).toHaveCount(0);
	await page.keyboard.press('Enter');
	await expect(year).toHaveValue('195');
});

test('says when nothing matches, and Enter does not send the form', async ({ page }) => {
	const fruit = field(page, 'Fruit');
	await fruit.click();
	await options(page).getByText('Apple').click();
	await fruit.click();
	await page.keyboard.type('zzz');
	await expect(page.getByRole('status').filter({ hasText: 'No fruit found' })).toBeVisible();
	await page.keyboard.press('Enter');
	await expect(fruit).toHaveValue('zzz');
	await expect(page.locator('output')).toHaveText('');
	await page.keyboard.press('Escape');
	await page.keyboard.press('Enter');
	await expect(page.locator('output')).toHaveText('fruit=apple&basket=apple&zone=seoul');
});

test('deleting the text or pressing the button clears the value', async ({ page }) => {
	const fruit = field(page, 'Fruit');
	for (const clear of [
		async () => {
			await fruit.fill('');
			await expect(active(page)).toHaveCount(0);
			await page.keyboard.press('Escape');
		},
		() => page.getByRole('button', { name: 'Clear fruit' }).click()
	]) {
		await fruit.click();
		await options(page).getByText('Banana').click();
		await expect(fruit).toHaveValue('Banana');
		await clear();
		await expect(fruit).toHaveValue('');
		await expect(page.getByRole('button', { name: 'Clear fruit' })).toHaveCount(0);
	}
});

test('a required value stops the form, and a reset brings the first values back', async ({ page }) => {
	const fruit = field(page, 'Fruit');
	await page.getByRole('button', { name: 'Send' }).click();
	await expect(fruit).toBeFocused();
	await expect(page.locator('output')).toHaveText('');

	await page.getByRole('button', { name: 'Remove Apple' }).click();
	await field(page, 'Year').click();
	await page.getByRole('button', { name: 'Reset' }).click();
	await expect(page.getByRole('button', { name: 'Remove Apple' })).toBeVisible();

	await fruit.click();
	await options(page).getByText('Banana').click();
	await page.getByRole('button', { name: 'Reset' }).click();
	await expect(fruit).toHaveValue('');
});

test('many: the list stays open, and Backspace removes the last chip', async ({ page }) => {
	const basket = field(page, 'Basket');
	await basket.click();
	await page.keyboard.type('ban');
	await page.keyboard.press('Enter');
	await expect(basket).toHaveValue('');
	await expect(options(page)).toHaveCount(5);
	await expect(active(page)).toHaveText('Banana');
	await expect(list(page).getByRole('option', { selected: true })).toHaveText(['Apple', 'Banana']);
	await page.keyboard.press('Enter');
	await expect(page.getByRole('button', { name: 'Remove Banana' })).toHaveCount(0);
	await page.keyboard.press('Backspace');
	await expect(page.getByRole('button', { name: /^Remove/ })).toHaveCount(0);
	await page.keyboard.press('Backspace');
	await expect(basket).toHaveValue('');
});

test('popup: the button opens a search, and focus comes back to it', async ({ page }) => {
	const zone = field(page, 'Time zone');
	await expect(zone).toHaveText('Seoul');
	await zone.click();
	const dialog = page.getByRole('dialog', { name: 'Search time zones' });
	const search = dialog.getByRole('combobox');
	await expect(search).toBeFocused();
	await expect(active(page)).toContainText('Seoul');
	await expect(page.getByRole('group', { name: 'Asia' })).toBeVisible();
	await page.keyboard.type('lon');
	await expect(page.getByRole('group')).toHaveCount(1);
	await page.keyboard.press('Enter');
	await expect(dialog).toHaveCount(0);
	await expect(zone).toBeFocused();
	await expect(zone).toHaveText('London');

	await zone.press('ArrowDown');
	await search.fill('paris');
	await page.keyboard.press('Escape');
	await expect(zone).toBeFocused();
	await expect(zone).toHaveText('London');
	await zone.click();
	await expect(search).toHaveValue('');
	await zone.click();
	await expect(dialog).toHaveCount(0);
});

test('options that a server sends later get the highlight and keep their label', async ({ page }) => {
	const repo = field(page, 'Repository');
	await repo.click();
	await page.keyboard.type('svelte');
	await expect(active(page)).toHaveText('svelte-1');
	await page.keyboard.press('ArrowDown');
	await page.keyboard.press('Enter');
	await expect(repo).toHaveValue('svelte-2');
	await page.waitForTimeout(100);
	await expect(repo).toHaveValue('svelte-2');
});

test('in a dialog, Escape closes only the list', async ({ page }) => {
	await page.getByRole('button', { name: 'Open dialog' }).click();
	const dialog = page.getByRole('dialog', { name: 'Order' });
	await field(page, 'In a dialog').click();
	await options(page).getByText('Apple').click();
	await expect(field(page, 'In a dialog')).toHaveValue('Apple');
	await page.keyboard.press('ArrowDown');
	await expect(list(page)).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(list(page)).toHaveCount(0);
	await expect(dialog).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(dialog).toHaveCount(0);
});

test('disabled and invalid', async ({ page }) => {
	await expect(field(page, 'Disabled')).toBeDisabled();
	await expect(field(page, 'Disabled')).toHaveValue('Apple');
	await expect(field(page, 'Invalid')).toHaveAttribute('aria-invalid', 'true');
	await expect(field(page, 'Fruit')).toHaveAttribute('aria-required', 'true');
});

test('Korean matches while it is composed, and choosing leaves nothing behind', async ({ page, browserName }) => {
	test.skip(browserName !== 'chromium', 'only Chromium can be told to compose');
	const basket = field(page, 'Basket');
	await basket.click();
	const cdp = await page.context().newCDPSession(page);
	const compose = (text: string) =>
		cdp.send('Input.imeSetComposition', { text, selectionStart: text.length, selectionEnd: text.length });
	await compose('ㅎ');
	await expect(options(page)).toHaveText(['한라봉']);
	await compose('하');
	await expect(basket).toHaveValue('하');
	await expect(options(page)).toHaveText(['한라봉']);
	await options(page).getByText('한라봉').click();
	await expect(page.getByRole('button', { name: 'Remove 한라봉' })).toBeVisible();
	await expect(basket).toHaveValue('');
	await page.waitForTimeout(100);
	await expect(basket).toHaveValue('');
	await expect(page.getByRole('button', { name: /^Remove/ })).toHaveCount(2);
});
