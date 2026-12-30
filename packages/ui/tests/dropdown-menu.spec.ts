import { expect, test, type Page } from '@playwright/test';

const item = (page: Page, name: string) => page.getByRole('menuitem', { name });
const trigger = (page: Page, name = 'Account') => page.getByRole('button', { name, exact: true });
const menus = (page: Page) => page.getByRole('menu');
const log = (page: Page) => page.getByTestId('log');

test.describe('dropdown menu', () => {
	let errors: Error[];
	test.beforeEach(async ({ page }) => {
		errors = [];
		page.on('pageerror', (error) => errors.push(error));
		await page.goto('/dropdown-menu', { waitUntil: 'networkidle' });
	});
	test.afterEach(() => expect(errors).toEqual([]));

	test('a click opens it with nothing highlighted, and an item closes it', async ({ page }) => {
		await trigger(page).click();
		await expect(menus(page)).toBeFocused();
		await expect(menus(page)).toHaveAccessibleName('Account');
		await expect(trigger(page)).toHaveAttribute('aria-expanded', 'true');
		await expect(page.locator('[data-highlighted]')).toHaveCount(0);
		await item(page, 'Billing').click();
		await expect(menus(page)).toHaveCount(0);
		await expect(trigger(page)).toBeFocused();
		await expect(log(page)).toHaveText('billing');
	});

	for (const [key, first] of [
		['Enter', 'Profile'],
		['Space', 'Profile'],
		['ArrowDown', 'Profile'],
		['ArrowUp', 'Delete']
	] as const) {
		test(`${key} opens it on ${first}`, async ({ page }) => {
			await trigger(page).press(key);
			await expect(item(page, first)).toBeFocused();
			await expect(log(page)).toHaveText('');
		});
	}

	for (const key of ['Enter', 'Space']) {
		test(`${key} chooses an item once and does not open the menu again`, async ({ page }) => {
			await trigger(page).press('ArrowDown');
			await expect(item(page, 'Profile')).toBeFocused();
			await page.keyboard.press(key, { delay: 50 });
			await expect(log(page)).toHaveText('profile');
			await expect(trigger(page)).toBeFocused();
			await expect(menus(page)).toHaveCount(0);
		});
	}

	test('arrows wrap and pass over disabled items, and Home and End jump', async ({ page }) => {
		await trigger(page).press('ArrowDown');
		await expect(item(page, 'Profile')).toBeFocused();
		await page.keyboard.press('ArrowUp');
		await expect(item(page, 'Delete')).toBeFocused();
		await page.keyboard.press('ArrowUp');
		await expect(item(page, 'Icons')).toBeFocused();
		await page.keyboard.press('Home');
		await expect(item(page, 'Profile')).toBeFocused();
		await page.keyboard.press('End');
		await expect(item(page, 'Delete')).toBeFocused();
		await page.keyboard.press('ArrowDown');
		await expect(item(page, 'Profile')).toBeFocused();
	});

	test('typing goes to an item', async ({ page }) => {
		await trigger(page).press('ArrowDown');
		await expect(item(page, 'Profile')).toBeFocused();
		await page.keyboard.type('te');
		await expect(item(page, 'Team')).toBeFocused();
	});

	test('arrows go into submenus and back, and Escape closes one level', async ({ page }) => {
		await trigger(page).press('ArrowDown');
		await page.keyboard.press('i');
		await expect(item(page, 'Invite users')).toBeFocused();
		await page.keyboard.press('ArrowRight');
		await expect(item(page, 'Email')).toBeFocused();
		await expect(menus(page).nth(1)).toHaveAccessibleName('Invite users');
		await page.keyboard.press('End');
		await page.keyboard.press('Enter');
		await expect(item(page, 'Calendar')).toBeFocused();
		await expect(menus(page)).toHaveCount(3);
		await page.keyboard.press('ArrowLeft');
		await expect(item(page, 'More')).toBeFocused();
		await page.keyboard.press('Escape');
		await expect(item(page, 'Invite users')).toBeFocused();
		await expect(menus(page)).toHaveCount(1);
		await page.keyboard.press('Escape');
		await expect(trigger(page)).toBeFocused();
		await expect(menus(page)).toHaveCount(0);
	});

	test('hovering opens a submenu, and an item in it can be clicked', async ({ page }) => {
		await trigger(page).click();
		await item(page, 'Invite users').hover();
		await expect(menus(page)).toHaveCount(2);
		await expect(item(page, 'Invite users')).toBeFocused();
		await item(page, 'Message').hover();
		await expect(item(page, 'Message')).toBeFocused();
		await expect(item(page, 'Invite users')).toHaveAttribute('data-highlighted');
		await item(page, 'Message').click();
		await expect(log(page)).toHaveText('message');
		await expect(menus(page)).toHaveCount(0);
	});

	test('crossing another item on the way to a submenu keeps it open', async ({ page }) => {
		await trigger(page).click();
		await item(page, 'Invite users').hover();
		await item(page, 'More').hover();
		await expect(menus(page)).toHaveCount(3);
		await page.mouse.move(0, 0);
		await item(page, 'Invite users').hover();
		await expect(menus(page)).toHaveCount(2);
		const from = (await item(page, 'Invite users').boundingBox())!;
		const to = (await item(page, 'More').boundingBox())!;
		const start = { x: from.x + from.width - 30, y: from.y + from.height - 2 };
		await page.mouse.move(start.x, start.y);
		await page.mouse.move(to.x + 10, to.y + 10, { steps: 12 });
		await expect(item(page, 'More')).toBeFocused();
	});

	test('stopping on another item closes the submenu', async ({ page }) => {
		await trigger(page).click();
		await item(page, 'Invite users').hover();
		await expect(menus(page)).toHaveCount(2);
		await item(page, 'Icons').hover();
		await expect(item(page, 'Icons')).toBeFocused();
		await expect(menus(page)).toHaveCount(1);
	});

	test('a click outside only closes, and the next one works', async ({ page }) => {
		await trigger(page).click();
		await page.getByRole('button', { name: 'Outside' }).click();
		await expect(menus(page)).toHaveCount(0);
		await expect(trigger(page)).toBeFocused();
		await page.getByRole('button', { name: 'Outside 0' }).click();
		await expect(page.getByRole('button', { name: 'Outside 1' })).toBeVisible();
	});

	test('the trigger closes it, and Tab moves on', async ({ page, browserName }) => {
		await trigger(page).click();
		await trigger(page).click();
		await expect(menus(page)).toHaveCount(0);
		await trigger(page).press('ArrowDown');
		await expect(item(page, 'Profile')).toBeFocused();
		await page.keyboard.press('Tab');
		await expect(menus(page)).toHaveCount(0);
		// WebKit, like Safari, leaves buttons out of Tab by default on a Mac only.
		if (browserName !== 'webkit') await expect(trigger(page, 'View')).toBeFocused();
	});

	test('pressing the trigger leaves focus in the menu until the click', async ({ page }) => {
		await trigger(page).click();
		await expect(menus(page)).toBeFocused();
		await trigger(page).hover();
		await page.mouse.down();
		await expect(menus(page)).toBeFocused();
		await page.mouse.up();
		await expect(menus(page)).toHaveCount(0);
		await expect(trigger(page)).toBeFocused();
	});

	test('a link item navigates', async ({ page }) => {
		await trigger(page).click();
		await item(page, 'Icons').click();
		await expect(page).toHaveURL(/\/icon$/);
	});

	test('a disabled item does nothing', async ({ page }) => {
		await trigger(page).click();
		await item(page, 'API').click({ force: true });
		await expect(menus(page)).toHaveCount(1);
		await expect(log(page)).toHaveText('');
	});

	test('checkbox and radio items keep it open and update the value', async ({ page }) => {
		await trigger(page, 'View').click();
		const panel = page.getByRole('menuitemcheckbox', { name: 'Panel' });
		await panel.click();
		await expect(panel).toHaveAttribute('aria-checked', 'true');
		const top = page.getByRole('menuitemradio', { name: 'Top' });
		await top.click();
		await expect(top).toHaveAttribute('aria-checked', 'true');
		await expect(page.getByTestId('view')).toHaveText('true true top');
		await expect(page.getByRole('group', { name: 'Panel position' })).toBeVisible();
	});

	test('the choices of one menu change what it does', async ({ page }) => {
		await trigger(page, 'View').press('ArrowUp');
		await expect(item(page, 'Zoom')).toBeFocused();
		await page.keyboard.press('ArrowDown');
		await expect(item(page, 'Zoom')).toBeFocused();
		await page.keyboard.press('ArrowRight');
		await page.keyboard.press('Enter');
		await expect(log(page)).toHaveText('in');
		await expect(menus(page)).toHaveCount(2);
		await page.keyboard.press('Escape');
		await expect(menus(page)).toHaveCount(0);

		await trigger(page, 'View').click();
		await page.getByRole('button', { name: 'Outside' }).click();
		// Not its focus: Safari on a Mac does not focus a clicked button.
		await expect(page.getByRole('button', { name: 'Outside 1' })).toBeVisible();
		await expect(menus(page)).toHaveCount(0);
	});

	test('right to left swaps the arrows and the side', async ({ page }) => {
		await trigger(page, 'قائمة').press('ArrowUp');
		await page.keyboard.press('ArrowLeft');
		await expect(item(page, 'ثلاثة')).toBeFocused();
		await expect(menus(page).nth(1)).toHaveAttribute('data-side', 'left');
		await page.keyboard.press('ArrowRight');
		await expect(item(page, 'اثنان')).toBeFocused();
	});

	test('it stays on screen when neither side has room', async ({ page }) => {
		await page.setViewportSize({ width: 500, height: 380 });
		await trigger(page).click();
		const box = (await menus(page).boundingBox())!;
		expect(box.height).toBeLessThan(380);
		expect(box.y).toBeGreaterThanOrEqual(0);
		await expect
			.poll(async () => {
				const { y, height } = (await menus(page).boundingBox())!;
				return y + height;
			})
			.toBeLessThanOrEqual(380.5);
	});

	test('it stays on screen', async ({ page }) => {
		await page.setViewportSize({ width: 320, height: 300 });
		await trigger(page, 'View').press('ArrowUp');
		await page.keyboard.press('ArrowRight');
		await expect(menus(page)).toHaveCount(2);
		for (const menu of await menus(page).all()) {
			const box = (await menu.boundingBox())!;
			expect(box.x).toBeGreaterThanOrEqual(0);
			expect(box.y).toBeGreaterThanOrEqual(0);
			expect(box.x + box.width).toBeLessThanOrEqual(320);
			expect(box.y + box.height).toBeLessThanOrEqual(300);
		}
	});
});

test.describe('between dialogs', () => {
	for (const menu of ['stop', 'continue']) {
		test(`Escape follows the shared rules: ${menu}`, async ({ page }) => {
			await page.goto(`/dropdown-menu/in-dialog?menu=${menu}`, { waitUntil: 'networkidle' });
			// With a key, because Safari on a Mac does not focus a clicked button to go back to.
			await page.getByRole('button', { name: 'Open outer' }).press('Enter');
			await trigger(page, 'Actions').click();
			await expect(item(page, 'Copy')).toBeVisible();
			await page.keyboard.press('Escape');
			await expect(menus(page)).toHaveCount(0);
			await expect(page.getByRole('heading', { name: 'Outer' })).toHaveCount(menu === 'stop' ? 1 : 0);
			await expect(
				menu === 'stop' ? trigger(page, 'Actions') : trigger(page, 'Open outer')
			).toBeFocused();
		});
	}

	test('an item can open a dialog, which gives focus back to the trigger', async ({ page }) => {
		await page.goto('/dropdown-menu/in-dialog', { waitUntil: 'networkidle' });
		await page.getByRole('button', { name: 'Open outer' }).click();
		await trigger(page, 'Actions').click();
		await item(page, 'Rename').click();
		await expect(page.getByLabel('Name')).toBeFocused();
		await page.keyboard.press('Escape');
		await expect(trigger(page, 'Actions')).toBeFocused();
	});
});

test.describe('with other layers', () => {
	test.beforeEach(({ page }) =>
		page.goto('/dropdown-menu/in-dialog', { waitUntil: 'networkidle' })
	);

	test('a click outside closes the menu, and the next one the popover around it', async ({
		page
	}) => {
		const heading = page.getByRole('heading', { name: 'Popover' });
		await page.getByRole('button', { name: 'Open popover' }).click();
		await trigger(page, 'Options').click();
		await expect(item(page, 'Sort')).toBeVisible();
		await expect(heading).toBeVisible();
		await page.mouse.click(600, 500);
		await expect(menus(page)).toHaveCount(0);
		await expect(heading).toBeVisible();
		await page.mouse.click(600, 500);
		await expect(heading).toBeHidden();
	});

	test('a menu that stays open under a dialog comes back when it closes', async ({ page }) => {
		await page.getByRole('button', { name: 'Open outer' }).click();
		await trigger(page, 'Actions').click();
		await item(page, 'Preview').click();
		const name = page.getByLabel('Name');
		await expect(name).toBeFocused();
		await name.click();
		await expect(name).toBeFocused();
		await expect(item(page, 'Preview')).toHaveCount(1);
		await page.keyboard.press('Escape');
		await expect(name).toHaveCount(0);
		await expect(item(page, 'Preview')).toBeFocused();
	});
});

test.describe('touch', () => {
	test.skip(({ browserName }) => browserName !== 'chromium', 'hasTouch needs Chromium');
	test.use({ hasTouch: true });

	test('taps open submenus, choose, and close from outside without a click', async ({ page }) => {
		await page.goto('/dropdown-menu', { waitUntil: 'networkidle' });
		await trigger(page).tap();
		await item(page, 'Invite users').tap();
		await expect(menus(page)).toHaveCount(2);
		await item(page, 'Email').tap();
		await expect(log(page)).toHaveText('email');
		await trigger(page).tap();
		await expect(menus(page)).toHaveCount(1);
		await page.getByRole('button', { name: 'Outside' }).tap();
		await expect(menus(page)).toHaveCount(0);
		await expect(page.getByRole('button', { name: 'Outside 0' })).toBeVisible();
	});
});
