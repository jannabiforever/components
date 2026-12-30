import { expect, test, type Page } from '@playwright/test';

const select = (page: Page, name: string) => page.getByRole('combobox', { name, exact: true });
const list = (page: Page) => page.getByRole('listbox');
const active = (page: Page) => page.locator('[role=option][data-active]');

test.beforeEach(async ({ page }) => {
	await page.goto('/select');
	// Hydrated once a press opens the list.
	await expect(async () => {
		await select(page, 'Year').press('Enter');
		await expect(list(page)).toBeVisible({ timeout: 200 });
	}).toPass();
	await page.keyboard.press('Escape');
	await expect(list(page)).toHaveCount(0);
});

test('choosing with the pointer changes the value once and keeps focus', async ({ page }) => {
	const fruit = select(page, 'Fruit');
	await expect(fruit).toHaveText('Choose a fruit');
	await fruit.click();
	await expect(fruit).toHaveAttribute('aria-expanded', 'true');
	await expect(page.getByRole('listbox', { name: 'Fruit' })).toBeVisible();
	await page.getByRole('option', { name: 'Banana' }).click();
	await expect(fruit).toHaveText('Banana');
	await expect(list(page)).toHaveCount(0);
	await expect(fruit).toBeFocused();

	await fruit.click();
	await expect(page.getByRole('option', { name: 'Banana', selected: true })).toBeVisible();
	await page.getByRole('option', { name: 'Banana' }).click();
	await expect(page.getByTestId('changes')).toHaveText('1');
});

test('the keyboard opens, moves, chooses and closes', async ({ page }) => {
	const fruit = select(page, 'Fruit');
	await fruit.press('ArrowDown');
	await expect(active(page)).toHaveText('Apple');
	await page.keyboard.press('ArrowDown');
	await page.keyboard.press('Enter');
	await expect(fruit).toHaveText('Banana');
	await expect(list(page)).toHaveCount(0);

	await page.keyboard.press('Space');
	await expect(active(page)).toHaveText('Banana');
	await page.keyboard.press('End');
	await expect(active(page)).toHaveText('Blueberry');
	await expect(fruit).toHaveAttribute('aria-activedescendant', /-2$/);
	await page.keyboard.press('Space');
	await expect(fruit).toHaveText('Blueberry');
	await expect(list(page)).toHaveCount(0);
	await expect(fruit).not.toHaveAttribute('aria-activedescendant');
});

test('Escape, Tab and a press elsewhere close without choosing', async ({ page }) => {
	const fruit = select(page, 'Fruit');
	for (const leave of [
		() => page.keyboard.press('Escape'),
		() => page.keyboard.press('Tab'),
		() => page.getByRole('heading').click(),
		() => fruit.click()
	]) {
		await fruit.press('ArrowDown');
		await page.keyboard.press('ArrowDown');
		await expect(active(page)).toHaveText('Banana');
		await leave();
		await expect(list(page)).toHaveCount(0);
		await expect(fruit).toHaveText('Choose a fruit');
	}
});

test('typing chooses while closed, and finds while open', async ({ page }) => {
	const zone = select(page, 'Time zone');
	await zone.focus();
	await page.keyboard.type('to');
	await expect(zone).toHaveText('Tokyo +9');
	await expect(list(page)).toHaveCount(0);

	await page.keyboard.press('Enter');
	await page.keyboard.type('p');
	await expect(active(page)).toHaveText('Paris +1');
	await expect(zone).toHaveText('Tokyo +9');
});

test('holding Enter opens the list once', async ({ page }) => {
	const fruit = select(page, 'Fruit');
	await fruit.focus();
	for (let i = 0; i < 4; i++) await page.keyboard.down('Enter');
	await expect(list(page)).toBeVisible();
	await expect(fruit).toHaveText('Choose a fruit');
});

test('a multiple select stays open and joins the labels', async ({ page }) => {
	const toppings = select(page, 'Toppings');
	await toppings.click();
	await expect(list(page)).toHaveAttribute('aria-multiselectable', 'true');
	await page.getByRole('option', { name: 'Mint' }).click();
	await page.keyboard.press('Home');
	await page.keyboard.press('Enter');
	await expect(list(page)).toBeVisible();
	await expect(toppings).toHaveText('Nuts, Mint');
	await page.getByRole('option', { name: 'Mint' }).click();
	await expect(toppings).toHaveText('Nuts');
});

test('a long list opens at the chosen option, inside the window', async ({ page }) => {
	await select(page, 'Year').click();
	await expect(active(page)).toHaveText('2026');
	await expect(active(page)).toBeInViewport({ ratio: 0.9 });
	const box = await list(page).boundingBox();
	const button = await select(page, 'Year').boundingBox();
	const window = page.viewportSize();
	if (!box || !button || !window) throw new Error('not shown');
	expect(box.y).toBeGreaterThanOrEqual(0);
	expect(box.y + box.height).toBeLessThanOrEqual(window.height);
	expect(Math.abs(box.x - button.x)).toBeLessThanOrEqual(1);
	expect(box.width).toBeGreaterThanOrEqual(button.width - 1);
	// Above or below the button, never over it.
	expect(box.y >= button.y + button.height || box.y + box.height <= button.y).toBe(true);
});

test('where neither side has room, the list shrinks to fit', async ({ page }) => {
	await page.setViewportSize({ width: 600, height: 420 });
	const year = select(page, 'Year');
	await year.click();
	const box = await list(page).boundingBox();
	const button = await year.boundingBox();
	if (!box || !button) throw new Error('not shown');
	expect(box.y).toBeGreaterThanOrEqual(0);
	expect(box.y + box.height).toBeLessThanOrEqual(420);
	expect(box.y >= button.y + button.height || box.y + box.height <= button.y).toBe(true);
	await expect(active(page)).toBeInViewport({ ratio: 0.9 });
});

test('inside a label, choosing does not open the list again', async ({ page }) => {
	await page.getByText('Inside a label').getByRole('combobox').click();
	await page.getByRole('option', { name: 'Banana' }).click();
	await expect(page.getByText('Inside a label').getByRole('combobox')).toHaveText('Banana');
	await expect(list(page)).toHaveCount(0);
});

test('a Field names, describes and marks it, and its label only focuses', async ({ page }) => {
	const plan = select(page, 'Plan');
	await expect(plan).toHaveAccessibleDescription('You can change it later. Choose a plan.');
	await expect(plan).toHaveAttribute('aria-invalid', 'true');
	await expect(plan).toHaveAttribute('aria-required', 'true');
	await page.getByText('Plan', { exact: true }).click();
	await expect(plan).toBeFocused();
	await expect(list(page)).toHaveCount(0);
	await plan.click();
	await expect(page.getByRole('listbox', { name: 'Plan' })).toBeVisible();
});

test('groups are named', async ({ page }) => {
	await select(page, 'Time zone').click();
	const europe = page.getByRole('group', { name: 'Europe' });
	await expect(europe.getByRole('option')).toHaveCount(2);
});

test('a form checks, sends and resets the values', async ({ page }) => {
	const send = page.getByRole('button', { name: 'Send' });
	await send.click();
	await expect(page.locator('output')).toHaveText('');
	await expect(select(page, 'Fruit')).toBeFocused();

	await page.keyboard.type('a');
	await select(page, 'Toppings').click();
	for (const name of ['Nuts', 'Honey']) await page.getByRole('option', { name }).click();
	// The list stays open over the button.
	await page.keyboard.press('Escape');
	await send.click();
	await expect(page.locator('output')).toHaveText('fruit=apple&zone=seoul&topping=nuts&topping=honey');

	await page.getByRole('button', { name: 'Reset' }).click();
	await expect(select(page, 'Fruit')).toHaveText('Choose a fruit');
	await expect(select(page, 'Toppings')).toHaveText('No toppings');
	await expect(select(page, 'Time zone')).toHaveText('서울 +9');
});

test('disabled closes the list and stops opening it', async ({ page }) => {
	await select(page, 'Fruit').press('Enter');
	await page.getByLabel('Disable fruit').evaluate((box: HTMLInputElement) => box.click());
	await expect(list(page)).toHaveCount(0);
	await expect(select(page, 'Fruit')).toBeDisabled();
	await select(page, 'Disabled').click({ force: true });
	await expect(list(page)).toHaveCount(0);
	await expect(select(page, 'Disabled')).toHaveText('Apple');
});

test('in a dialog, Escape closes the list first and the dialog next', async ({ page }) => {
	await page.getByRole('button', { name: 'Open dialog' }).click();
	const inside = select(page, 'In a dialog');
	await inside.click();
	await page.getByRole('option', { name: 'Apple' }).click();
	await expect(inside).toHaveText('Apple');

	await inside.click();
	await page.keyboard.press('Escape');
	await expect(list(page)).toHaveCount(0);
	await expect(page.getByRole('dialog')).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(page.getByRole('dialog')).toBeHidden();
});
