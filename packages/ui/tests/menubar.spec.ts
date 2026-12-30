import { expect, test, type Page } from '@playwright/test';

const trigger = (page: Page, name: string) =>
	page.getByRole('menubar').getByRole('menuitem', { name, exact: true });
const item = (page: Page, name: string) => page.getByRole('menu').getByRole('menuitem', { name });
const menus = (page: Page) => page.getByRole('menu');
const log = (page: Page) => page.getByTestId('log');
/** The bar sets `tabindex` once it runs. A click before that does nothing, and can come first. */
const openPage = async (page: Page) => {
	await page.goto('/menubar');
	for (const name of ['File', 'One', 'ملف']) {
		await expect(trigger(page, name)).toHaveAttribute('tabindex', '0');
	}
};
/** Exactly this menu is open. */
const expectOpen = async (page: Page, name: string) => {
	await expect(menus(page)).toHaveCount(1);
	await expect(menus(page)).toHaveAccessibleName(name);
};

test.describe('menubar', () => {
	let errors: Error[];
	test.beforeEach(async ({ page }) => {
		errors = [];
		page.on('pageerror', (error) => errors.push(error));
		await openPage(page);
	});
	test.afterEach(() => expect(errors).toEqual([]));

	test('a click opens a menu with nothing highlighted, and another click closes it', async ({
		page
	}) => {
		await trigger(page, 'File').click();
		await expectOpen(page, 'File');
		await expect(menus(page)).toBeFocused();
		await expect(trigger(page, 'File')).toHaveAttribute('aria-expanded', 'true');
		await expect(page.locator('[data-highlighted]')).toHaveCount(0);
		await trigger(page, 'File').click();
		await expect(menus(page)).toHaveCount(0);
		await expect(trigger(page, 'File')).toBeFocused();
		await expect(log(page)).toHaveText('+file,-file');
	});

	test('hovering opens nothing until a menu is open, and then switches', async ({ page }) => {
		await trigger(page, 'Edit').hover();
		await expect(menus(page)).toHaveCount(0);
		await trigger(page, 'File').click();
		await trigger(page, 'Edit').hover();
		await expectOpen(page, 'Edit');
		await expect(menus(page)).toBeFocused();
		await trigger(page, 'History').hover();
		await expectOpen(page, 'Edit');
		await trigger(page, 'File').hover();
		await expectOpen(page, 'File');
		await expect(log(page)).toHaveText('+file,-file,+file');
	});

	test('arrows move between closed triggers, around the ends and past disabled ones', async ({
		page
	}) => {
		await trigger(page, 'File').focus();
		await page.keyboard.press('ArrowRight');
		await expect(trigger(page, 'Edit')).toBeFocused();
		await page.keyboard.press('ArrowRight');
		await expect(trigger(page, 'View')).toBeFocused();
		await page.keyboard.press('End');
		await page.keyboard.press('ArrowRight');
		await expect(trigger(page, 'File')).toBeFocused();
		await expect(menus(page)).toHaveCount(0);
	});

	for (const [key, first] of [
		['Enter', 'New tab'],
		['Space', 'New tab'],
		['ArrowDown', 'New tab'],
		['ArrowUp', 'Print…']
	] as const) {
		test(`${key} opens a menu on ${first}`, async ({ page }) => {
			await trigger(page, 'File').press(key);
			await expect(item(page, first)).toBeFocused();
			await expectOpen(page, 'File');
		});
	}

	test('arrows out of a menu open the one beside it', async ({ page }) => {
		await trigger(page, 'File').press('ArrowDown');
		await expect(item(page, 'New tab')).toBeFocused();
		await page.keyboard.press('ArrowRight');
		await expect(item(page, 'Undo')).toBeFocused();
		await expectOpen(page, 'Edit');
		await page.keyboard.press('ArrowRight');
		await expect(page.getByRole('menuitemcheckbox', { name: 'Bookmarks bar' })).toBeFocused();
		await page.keyboard.press('ArrowLeft');
		await page.keyboard.press('ArrowLeft');
		await expect(item(page, 'New tab')).toBeFocused();
		await page.keyboard.press('ArrowLeft');
		await expectOpen(page, 'Profiles');
	});

	test('arrows go into and out of a submenu before they leave the menu', async ({ page }) => {
		await trigger(page, 'File').press('ArrowUp');
		await page.keyboard.press('ArrowUp');
		await expect(item(page, 'Share')).toBeFocused();
		await page.keyboard.press('ArrowRight');
		await expect(item(page, 'Email link')).toBeFocused();
		await page.keyboard.press('ArrowLeft');
		await expect(item(page, 'Share')).toBeFocused();
		await page.keyboard.press('ArrowRight');
		await expect(item(page, 'Email link')).toBeFocused();
		await page.keyboard.press('ArrowRight');
		await expectOpen(page, 'Edit');
		await expect(item(page, 'Undo')).toBeFocused();
	});

	test('Escape and choosing an item go back to the trigger', async ({ page }) => {
		await trigger(page, 'File').press('ArrowDown');
		await page.keyboard.press('ArrowRight');
		await expect(item(page, 'Undo')).toBeFocused();
		await page.keyboard.press('Escape');
		await expect(menus(page)).toHaveCount(0);
		await expect(trigger(page, 'Edit')).toBeFocused();
		await trigger(page, 'File').click();
		await item(page, 'New tab').click();
		await expect(trigger(page, 'File')).toBeFocused();
		await expect(menus(page)).toHaveCount(0);
		await expect(log(page)).toHaveText('+file,-file,+file,-file,tab');
		// The bar knows that it closed, so hovering does not open anything.
		await trigger(page, 'Edit').hover();
		await expect(menus(page)).toHaveCount(0);
	});

	test('Tab stops at the bar once, and leaves it from an open menu', async ({
		page,
		browserName
	}) => {
		// WebKit, like Safari, leaves buttons out of Tab by default on a Mac only.
		test.skip(browserName === 'webkit');
		await trigger(page, 'Edit').press('ArrowDown');
		await expect(item(page, 'Undo')).toBeFocused();
		await page.keyboard.press('Tab');
		await expect(menus(page)).toHaveCount(0);
		await expect(trigger(page, 'One')).toBeFocused();
		await page.keyboard.press('Shift+Tab');
		await expect(trigger(page, 'Edit')).toBeFocused();
	});

	test('a click outside only closes', async ({ page }) => {
		await trigger(page, 'File').click();
		await page.getByRole('button', { name: 'Outside' }).click();
		await expect(menus(page)).toHaveCount(0);
		await expect(page.getByRole('button', { name: 'Outside 0' })).toBeVisible();
	});

	test('checkbox and radio items update the value', async ({ page }) => {
		await trigger(page, 'View').click();
		await page.getByRole('menuitemcheckbox', { name: 'Bookmarks bar' }).click();
		await trigger(page, 'Profiles').hover();
		await page.getByRole('menuitemradio', { name: 'Luis' }).click();
		await expect(page.getByTestId('view')).toHaveText('true true Luis');
	});

	test('a disabled menu does not open', async ({ page }) => {
		await trigger(page, 'History').click({ force: true });
		await expect(menus(page)).toHaveCount(0);
		await expect(trigger(page, 'History')).toHaveAttribute('aria-disabled', 'true');
	});

	test('the app can open a menu', async ({ page }) => {
		await page.getByRole('button', { name: 'Open Edit' }).click();
		await expectOpen(page, 'Edit');
		await expect(item(page, 'Redo')).toBeFocused();
		await page.keyboard.press('ArrowLeft');
		await expectOpen(page, 'File');
	});

	test('the choices of one bar change what it does', async ({ page }) => {
		await trigger(page, 'One').press('ArrowLeft');
		await expect(trigger(page, 'One')).toBeFocused();
		await page.keyboard.press('ArrowRight');
		await expect(trigger(page, 'Two')).toBeFocused();
		await page.keyboard.press('Enter');
		await expect(menus(page)).toHaveCount(0);

		// Without switching on hover, a press on another trigger still takes one click.
		await trigger(page, 'One').click();
		await trigger(page, 'Three').hover();
		await expectOpen(page, 'One');
		await trigger(page, 'Three').click();
		await expectOpen(page, 'Three');
		await page.keyboard.press('ArrowRight');
		await expectOpen(page, 'Three');
		await page.keyboard.press('ArrowLeft');
		await expectOpen(page, 'One');
	});

	test('right to left swaps the arrows', async ({ page }) => {
		await trigger(page, 'ملف').press('ArrowLeft');
		await expect(trigger(page, 'تحرير')).toBeFocused();
		await page.keyboard.press('ArrowDown');
		await expect(item(page, 'تراجع')).toBeFocused();
		await page.keyboard.press('ArrowRight');
		await expect(item(page, 'جديد')).toBeFocused();
	});
});

test('in a dialog, switching menus keeps the dialog, and Escape closes one at a time', async ({
	page
}) => {
	await page.goto('/menubar/in-dialog');
	const dialog = page.getByRole('dialog');
	// A click before the page runs does nothing.
	await expect(async () => {
		if (!(await dialog.isVisible())) await page.getByRole('button', { name: 'Open' }).click();
		await expect(dialog).toBeVisible({ timeout: 500 });
	}).toPass();
	await trigger(page, 'File').press('ArrowDown');
	await expect(item(page, 'New')).toBeFocused();
	await page.keyboard.press('ArrowRight');
	await expect(item(page, 'Undo')).toBeFocused();
	await expectOpen(page, 'Edit');
	await page.keyboard.press('Escape');
	await expect(menus(page)).toHaveCount(0);
	await expect(trigger(page, 'Edit')).toBeFocused();
	await page.keyboard.press('Escape');
	await expect(dialog).toHaveCount(0);
});

test.describe('touch', () => {
	test.skip(({ browserName }) => browserName !== 'chromium', 'hasTouch needs Chromium');
	test.use({ hasTouch: true });

	test('one tap goes from one menu to another', async ({ page }) => {
		await openPage(page);
		await trigger(page, 'File').tap();
		await expectOpen(page, 'File');
		await trigger(page, 'Edit').tap();
		await expectOpen(page, 'Edit');
		await trigger(page, 'Edit').tap();
		await expect(menus(page)).toHaveCount(0);
	});
});
