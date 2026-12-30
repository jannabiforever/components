import { expect, test, type Page } from '@playwright/test';

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const text = (page: Page, text: string) => page.locator('[role=tooltip]', { hasText: text });
const layer = (page: Page, name: string) => page.getByRole('dialog', { name, exact: true });
/** Longer than any delay on the page. */
const settle = (page: Page) => page.waitForTimeout(400);

test.beforeEach(async ({ page }) => {
	await page.goto('/tooltip', { waitUntil: 'networkidle' });
});

test('describes its trigger, also while closed, and keeps other descriptions', async ({ page }) => {
	await expect(text(page, 'Save the file')).toBeHidden();
	await expect(button(page, 'Save')).toHaveAccessibleDescription(
		'Another description. Save the file'
	);
	await expect(button(page, 'Copy')).toHaveAccessibleDescription('Copy the file');
});

test('shows in the top layer next to its trigger, and can be hovered', async ({ page }) => {
	await button(page, 'Save').hover();
	const popup = text(page, 'Save the file');
	await expect(popup).toBeVisible();
	await expect(popup).toHaveAttribute('data-side', 'top');
	expect(await popup.evaluate((node) => node.matches(':popover-open'))).toBe(true);
	const [from, to] = [await button(page, 'Save').boundingBox(), await popup.boundingBox()];
	expect(Math.round(from!.y - (to!.y + to!.height))).toBe(8);
	await popup.hover();
	await settle(page);
	await expect(popup).toBeVisible();
	await page.mouse.move(700, 600);
	await expect(popup).toBeHidden();
});

test('only one shows at a time', async ({ page }) => {
	await button(page, 'Save').hover();
	await expect(text(page, 'Save the file')).toBeVisible();
	await button(page, 'Copy').hover();
	await expect(text(page, 'Copy the file')).toBeVisible();
	await expect(text(page, 'Save the file')).toBeHidden();
});

test('using the trigger closes it, and it stays closed', async ({ page }) => {
	await button(page, 'Save').hover();
	await expect(text(page, 'Save the file')).toBeVisible();
	await button(page, 'Save').click();
	await settle(page);
	await expect(text(page, 'Save the file')).toBeHidden();
});

test('can be switched off, also while it shows', async ({ page }) => {
	const set = () => page.getByLabel('On').evaluate((input: HTMLInputElement) => input.click());
	await button(page, 'Switched').hover();
	await expect(text(page, 'Can be off')).toBeVisible();
	await set();
	await expect(text(page, 'Can be off')).toBeHidden();
	await expect(button(page, 'Switched')).not.toHaveAttribute('aria-describedby');
	await set();
	await expect(button(page, 'Switched')).toHaveAccessibleDescription('Can be off');
});

test.describe('a disabled trigger', () => {
	test('shows it to a mouse when natively disabled', async ({ page }) => {
		await button(page, 'Native').hover({ force: true });
		await expect(text(page, 'Nothing to undo')).toBeVisible();
		await page.mouse.move(700, 600);
		await expect(text(page, 'Nothing to undo')).toBeHidden();
	});
	test('shows it to the keyboard too with aria-disabled', async ({ page }) => {
		await page.keyboard.press('Shift');
		await button(page, 'Aria').focus();
		await expect(text(page, 'Nothing to redo')).toBeVisible();
	});
	test('closes it on leaving when it became disabled meanwhile', async ({ page }) => {
		await button(page, 'Copy').hover();
		await expect(text(page, 'Copy the file')).toBeVisible();
		await button(page, 'Copy').evaluate((node: HTMLButtonElement) => (node.disabled = true));
		await page.mouse.move(700, 600);
		await expect(text(page, 'Copy the file')).toBeHidden();
	});
});

// The relevant cases of the contract for layers: one Escape closes one thing, from the top down,
// focus stays where it was, and nothing is left behind.
test.describe('with other layers', () => {
	const left = (page: Page) =>
		page.evaluate(() => document.querySelectorAll('[role=tooltip]:popover-open').length);

	test('Escape closes only the tooltip, in a dialog without our provider', async ({ page }) => {
		await button(page, 'Plain dialog').click();
		await button(page, 'In plain').hover();
		await expect(text(page, 'Inside the plain dialog')).toBeVisible();
		await page.keyboard.press('Escape');
		await expect(text(page, 'Inside the plain dialog')).toBeHidden();
		await expect(layer(page, 'Plain')).toBeVisible();
		await page.keyboard.press('Escape');
		await expect(layer(page, 'Plain')).toBeHidden();
	});

	test('Escape goes tooltip, popover, dialog', async ({ page }) => {
		await button(page, 'Dialog').click();
		await button(page, 'Popover').click();
		await button(page, 'Inside').hover();
		const inside = text(page, 'Inside the popover');
		await expect(inside).toBeVisible();
		const focused = await page.evaluateHandle(() => document.activeElement);
		await page.keyboard.press('Escape');
		await expect(inside).toBeHidden();
		await expect(layer(page, 'Popover')).toBeVisible();
		expect(await focused.evaluate((node) => node === document.activeElement)).toBe(true);
		await page.keyboard.press('Escape');
		await expect(layer(page, 'Popover')).toBeHidden();
		await expect(layer(page, 'Dialog')).toBeVisible();
		await page.mouse.move(700, 600);
		await page.keyboard.press('Escape');
		await expect(layer(page, 'Dialog')).toBeHidden();
	});

	test('holding Escape closes only the tooltip', async ({ page }) => {
		await button(page, 'Dialog').click();
		await button(page, 'Popover').hover();
		await expect(text(page, 'Opens a popover')).toBeVisible();
		for (let i = 0; i < 4; i++) await page.keyboard.down('Escape');
		await page.keyboard.up('Escape');
		await expect(text(page, 'Opens a popover')).toBeHidden();
		await expect(layer(page, 'Dialog')).toBeVisible();
	});

	test('a click on the tooltip is not outside the popover it is in', async ({ page }) => {
		await button(page, 'Dialog').click();
		await button(page, 'Popover').click();
		await button(page, 'Inside').hover();
		await text(page, 'Inside the popover').click();
		await settle(page);
		await expect(layer(page, 'Popover')).toBeVisible();
		await expect(text(page, 'Inside the popover')).toBeVisible();
	});

	test('a trigger that opens a layer closes its tooltip first', async ({ page }) => {
		await page.keyboard.press('Shift');
		await button(page, 'Dialog').focus();
		await expect(text(page, 'Opens a dialog')).toBeVisible();
		await page.keyboard.press('Enter');
		await expect(layer(page, 'Dialog')).toBeVisible();
		await expect(text(page, 'Opens a dialog')).toBeHidden();
	});

	test('closing the layer takes the tooltip in it along', async ({ page }) => {
		await button(page, 'Dialog').click();
		await button(page, 'Popover').hover();
		await expect(text(page, 'Opens a popover')).toBeVisible();
		await page.evaluate(() => document.querySelector<HTMLDialogElement>('dialog[open]')!.close());
		await expect(layer(page, 'Dialog')).toBeHidden();
		await expect.poll(() => left(page)).toBe(0);
	});

	test('focus that a closing layer gives back opens no tooltip', async ({ page }) => {
		const opener = button(page, 'Dialog');
		await page.keyboard.press('Shift');
		await opener.focus();
		await expect(text(page, 'Opens a dialog')).toBeVisible();
		await page.keyboard.press('Enter');
		await expect(layer(page, 'Dialog')).toBeVisible();
		await page.keyboard.press('Escape');
		await expect(layer(page, 'Dialog')).toBeHidden();
		await expect(opener).toBeFocused();
		await settle(page);
		expect(await left(page)).toBe(0);
		// Coming back to it on purpose still does.
		await button(page, 'Dialog soon').focus();
		await opener.focus();
		await expect(text(page, 'Opens a dialog')).toBeVisible();
	});

	test('a dialog that opens by itself gets Escape, not the tooltip under it', async ({ page }) => {
		await button(page, 'Dialog soon').click();
		await button(page, 'Dialog').hover();
		await expect(text(page, 'Opens a dialog')).toBeVisible();
		await expect(layer(page, 'Dialog')).toBeVisible();
		await page.keyboard.press('Escape');
		await expect(layer(page, 'Dialog')).toBeHidden();
	});
});
