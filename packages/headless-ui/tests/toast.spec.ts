import { expect, test, type Page } from '@playwright/test';

// The demo gives toasts 1 second, errors no limit, and shows at most 3.
const region = (page: Page) => page.getByRole('region', { name: 'Notifications' });
const toasts = (page: Page) => region(page).getByRole('listitem');
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const text = (page: Page) => page.getByRole('textbox', { name: 'text' });
const focusIn = (page: Page, titled: string) =>
	expect(toasts(page).filter({ hasText: titled })).toBeFocused();
/** Safari skips buttons on Tab unless Option is held. */
const tab = (page: Page, browserName: string) =>
	page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab');
/** By keyboard, so that focus counts as visible. */
async function pressButton(page: Page, name: string) {
	await button(page, name).focus();
	await page.keyboard.press('Enter');
}

let errors: Error[];
test.beforeEach(async ({ page }) => {
	errors = [];
	page.on('pageerror', (error) => errors.push(error));
	await page.goto('/toast', { waitUntil: 'networkidle' });
	await expect(toasts(page)).toHaveCount(0);
});
test.afterEach(() => expect(errors).toEqual([]));

test('live regions are there before the first toast, in the HTML from the server', async ({
	page,
	request
}) => {
	const html = await (await request.get('/toast')).text();
	expect(html).toContain('role="status"');
	expect(html).toContain('role="alert"');
	expect(html).toContain('Welcome');
	await expect(page.getByRole('status')).toBeAttached();
	await expect(page.getByRole('alert')).toBeAttached();
	await expect(region(page)).toHaveCount(0);
});

test('announces politely, and an error at once', async ({ page }) => {
	await button(page, 'note').click();
	await expect(page.getByRole('status')).toHaveText('Note 1. It goes by itself');
	await button(page, 'fail').click();
	await expect(page.getByRole('alert')).toHaveText('Broken 2');
	await button(page, 'delete').click();
	await expect(page.getByRole('status')).toContainText('Deleted 3. Undo (F8)');
	await expect(page.getByRole('status')).toHaveText('');
	await expect(page.getByRole('alert')).toHaveText('');
});

test('does not take focus, and goes when its time is over', async ({ page }) => {
	await pressButton(page, 'note');
	await expect(toasts(page)).toHaveCount(1);
	await expect(button(page, 'note')).toBeFocused();
	await expect(toasts(page)).toHaveCount(0);
});

test('forever and infinity both stay', async ({ page }) => {
	await button(page, 'infinite').click();
	await button(page, 'fail').click();
	await page.waitForTimeout(1500);
	await expect(toasts(page)).toHaveCount(2);
});

test('the timer stops under the pointer and goes on after', async ({ page }) => {
	await button(page, 'note').click();
	await toasts(page).hover();
	await page.waitForTimeout(1500);
	await expect(toasts(page)).toHaveCount(1);
	await page.mouse.move(5, 5);
	await expect(toasts(page)).toHaveCount(0);
});

test('the timer stops while focus is inside', async ({ page }) => {
	await pressButton(page, 'note');
	await page.keyboard.press('F8');
	await focusIn(page, 'Note 1');
	await page.waitForTimeout(1500);
	await expect(toasts(page)).toHaveCount(1);
	await page.keyboard.press('F8');
	await expect(button(page, 'note')).toBeFocused();
	await expect(toasts(page)).toHaveCount(0);
});

test('the timer stops while the page is hidden', async ({ page }) => {
	const setHidden = (hidden: boolean) =>
		page.evaluate((hidden) => {
			Object.defineProperty(document, 'hidden', { value: hidden, configurable: true });
			document.dispatchEvent(new Event('visibilitychange'));
		}, hidden);
	await button(page, 'note').click();
	await setHidden(true);
	await page.waitForTimeout(1500);
	await expect(toasts(page)).toHaveCount(1);
	await setHidden(false);
	await expect(toasts(page)).toHaveCount(0);
});

test('closing a focused toast goes to its neighbour, then back', async ({ page, browserName }) => {
	await pressButton(page, 'delete');
	await pressButton(page, 'delete');
	await page.keyboard.press('F8');
	await focusIn(page, 'Deleted 2');
	await tab(page, browserName);
	await expect(button(page, 'Undo').first()).toBeFocused();
	await page.keyboard.press('Enter');
	await focusIn(page, 'Deleted 1');
	await button(page, 'Close Deleted 1').focus();
	await page.keyboard.press('Enter');
	await expect(toasts(page)).toHaveCount(0);
	await expect(button(page, 'delete')).toBeFocused();
	await expect(page.locator('#log')).toHaveText('undo');
	// Nothing thinks that focus is still inside.
	await pressButton(page, 'note');
	await expect(toasts(page)).toHaveCount(1);
	await expect(toasts(page)).toHaveCount(0);
});

test('closing with the mouse gives focus back, not to a neighbour', async ({ page, browserName }) => {
	await button(page, 'delete').click();
	await button(page, 'note').click();
	await text(page).click();
	await button(page, 'Close Deleted 1').click();
	// Safari does not focus a clicked button, so focus was already lost before the toast had it.
	if (browserName !== 'webkit') await expect(text(page)).toBeFocused();
	await page.mouse.move(5, 5);
	await expect(toasts(page)).toHaveCount(0);
});

test('when there is nothing to go back to, focus is not stuck in a removed toast', async ({
	page,
	browserName
}) => {
	await button(page, 'note').click();
	await page.evaluate(() => (document.activeElement as HTMLElement).blur());
	await page.keyboard.press('F8');
	await tab(page, browserName);
	await page.keyboard.press('Enter');
	await expect(toasts(page)).toHaveCount(0);
	await button(page, 'note').click();
	await expect(toasts(page)).toHaveCount(1);
	await expect(toasts(page)).toHaveCount(0);
});

test('shows the newest that fit, and the others when there is room', async ({ page }) => {
	for (let i = 0; i < 4; i++) await button(page, 'fail').click();
	await expect(toasts(page)).toContainText(['Broken 4', 'Broken 3', 'Broken 2']);
	await button(page, 'Close Broken 3').click();
	await expect(toasts(page)).toContainText(['Broken 4', 'Broken 2', 'Broken 1']);
});

test('nothing moves from under someone who is in the toasts', async ({ page }) => {
	for (let i = 0; i < 3; i++) await button(page, 'fail').click();
	await page.keyboard.press('F8');
	await focusIn(page, 'Broken 3');
	await button(page, 'fail').dispatchEvent('click');
	await expect(page.getByRole('alert')).toContainText('Broken 4');
	await expect(toasts(page)).toContainText(['Broken 3', 'Broken 2', 'Broken 1']);
	await page.keyboard.press('Escape');
	await expect(toasts(page)).toContainText(['Broken 4', 'Broken 3', 'Broken 2']);
});

test('update replaces it, starts its time, and keeps focus in it', async ({ page, browserName }) => {
	await pressButton(page, 'delete');
	await expect(toasts(page)).toHaveCount(1);
	await page.keyboard.press('F8');
	await tab(page, browserName);
	await expect(button(page, 'Undo')).toBeFocused();
	await button(page, 'update last').dispatchEvent('click');
	await expect(button(page, 'Undo')).toHaveCount(0);
	await focusIn(page, 'Changed');
	await page.keyboard.press('Escape');
	await expect(button(page, 'delete')).toBeFocused();
	await expect(toasts(page)).toHaveCount(0);
	// Closed now, so an update does not bring it back.
	await button(page, 'update last').click();
	await page.waitForTimeout(200);
	await expect(toasts(page)).toHaveCount(0);
});

test('a promise ends in a success or an error, even after closing', async ({ page }) => {
	await button(page, 'save').click();
	await page.waitForTimeout(1300);
	await expect(toasts(page)).toContainText(['Saving']);
	await button(page, 'resolve').click();
	await expect(toasts(page)).toContainText(['Saved a.txt']);
	await expect(toasts(page)).toHaveCount(0);

	await button(page, 'save').click();
	await button(page, 'Close Saving').click();
	await expect(toasts(page)).toHaveCount(0);
	await button(page, 'reject').click();
	await expect(toasts(page)).toContainText(['Failed: offline']);
	await expect(page.getByRole('alert')).toHaveText('Failed: offline');
});

test.describe('with a dialog open', () => {
	const dialog = (page: Page, name: string) => page.getByRole('dialog', { name, exact: true });
	/** Whether a real click in its middle would reach it. */
	const onTop = (page: Page) =>
		toasts(page)
			.first()
			.evaluate((toast) => {
				const { x, y, width, height } = toast.getBoundingClientRect();
				return toast.contains(document.elementFromPoint(x + 8, y + height / 2)) && width > 0;
			});

	test('toasts from before stay on top through stacked dialogs', async ({ page }) => {
		await button(page, 'fail').click();
		await pressButton(page, 'open lower');
		expect(await onTop(page)).toBe(true);
		await button(page, 'open upper').click();
		await expect(button(page, 'in upper')).toBeFocused();
		expect(await onTop(page)).toBe(true);
		await page.keyboard.press('Escape');
		await expect(dialog(page, 'upper')).toHaveCount(0);
		await expect(dialog(page, 'lower')).toBeVisible();
		expect(await onTop(page)).toBe(true);
		await page.keyboard.press('Escape');
		await expect(page.getByRole('dialog')).toHaveCount(0);
		await expect(button(page, 'open lower')).toBeFocused();
		expect(await onTop(page)).toBe(true);
		await button(page, 'Close Broken 1').click();
		await expect(toasts(page)).toHaveCount(0);
	});

	test('clicking a toast closes only the toast, and it is announced', async ({ page }) => {
		await button(page, 'open lower').click();
		await dialog(page, 'lower').getByRole('button', { name: 'delete', exact: true }).click();
		await expect(page.getByRole('status')).toHaveText('Deleted 1. Undo (F8)');
		await toasts(page).getByText('Deleted 1').click();
		await expect(dialog(page, 'lower')).toBeVisible();
		await button(page, 'Undo').click();
		await expect(page.locator('#log')).toHaveText('undo');
		await expect(toasts(page)).toHaveCount(0);
		await expect(dialog(page, 'lower')).toBeVisible();
		await page.keyboard.press('Escape');
		await expect(page.getByRole('dialog')).toHaveCount(0);
	});

	test('Escape in a toast only leaves the toasts, then closes the dialog', async ({ page }) => {
		await button(page, 'open lower').click();
		const input = dialog(page, 'lower').getByRole('textbox');
		await input.focus();
		await dialog(page, 'lower').getByRole('button', { name: 'fail' }).dispatchEvent('click');
		await expect(toasts(page)).toHaveCount(1);
		await page.keyboard.press('F8');
		await focusIn(page, 'Broken 1');
		await page.keyboard.press('Escape');
		await expect(dialog(page, 'lower')).toBeVisible();
		await expect(input).toBeFocused();
		await page.keyboard.press('Escape');
		await expect(page.getByRole('dialog')).toHaveCount(0);
		await expect(toasts(page)).toHaveCount(1);
	});

	test('an action can open a dialog, which gives focus back past the toast', async ({ page, browserName }) => {
		await pressButton(page, 'delete then ask');
		await page.keyboard.press('F8');
		await focusIn(page, 'Deleted 1');
		await tab(page, browserName);
		await expect(button(page, 'Undo')).toBeFocused();
		await page.keyboard.press('Enter');
		await expect(button(page, 'in upper')).toBeFocused();
		await page.keyboard.press('Escape');
		await expect(button(page, 'delete then ask')).toBeFocused();
	});

	test('removing the provider takes the toasts out of the dialog, and nothing else', async ({
		page
	}) => {
		await button(page, 'fail').click();
		await button(page, 'open lower').click();
		await expect(page.locator('dialog .toasts')).toHaveCount(1);
		await button(page, 'remove provider').dispatchEvent('click');
		await expect(page.locator('.toasts')).toHaveCount(0);
		await expect(page.locator('dialog')).toHaveCount(0);
		await expect(page.locator('#after')).toBeVisible();
	});
});

for (const where of ['page', 'dialog'] as const) {
	test.describe(`with a popover open on the ${where}`, () => {
		const name = `${where} popover`;
		const popover = (page: Page) => page.getByRole('dialog', { name, exact: true });
		const input = (page: Page) => page.getByRole('textbox', { name: `in ${name}` });

		test.beforeEach(async ({ page }) => {
			if (where === 'dialog') await button(page, 'open lower').click();
			await button(page, name).click();
			await expect(popover(page)).toBeVisible();
			await input(page).focus();
		});

		test('its toasts are on top, and using them leaves it open', async ({ page, browserName }) => {
			// Under the toasts as well, so that only the order decides which one is hit.
			await page.addStyleTag({
				content: '.popover { inset: 0 !important; width: 100vw; height: 100vh; margin: 0; }'
			});
			await button(page, `delete from ${name}`).click();
			await input(page).focus();
			await button(page, 'Undo').click();
			await expect(page.locator('#log')).toHaveText('undo');
			await expect(toasts(page)).toHaveCount(0);
			await expect(popover(page)).toBeVisible();
			// Safari does not focus a clicked button, so there is no focus to give back.
			if (browserName !== 'webkit') await expect(input(page)).toBeFocused();

			await button(page, `delete from ${name}`).click();
			await toasts(page).getByText('Deleted').click();
			await button(page, 'Close Deleted 2').click();
			await expect(toasts(page)).toHaveCount(0);
			await expect(popover(page)).toBeVisible();
		});

		test('a press with one end on a toast closes nothing, and one outside still does', async ({
			page
		}) => {
			await button(page, `delete from ${name}`).click();
			const box = (await toasts(page).boundingBox())!;
			const outside = { x: 5, y: 400 };
			const onToast = { x: box.x + 5, y: box.y + 5 };
			for (const { from, to } of [
				{ from: onToast, to: outside },
				{ from: outside, to: onToast }
			]) {
				await page.mouse.move(from.x, from.y);
				await page.mouse.down();
				await page.mouse.move(to.x, to.y);
				await page.mouse.up();
				await expect(popover(page)).toBeVisible();
			}
			await page.mouse.click(outside.x, outside.y);
			await expect(popover(page)).toBeHidden();
			await expect(toasts(page)).toHaveCount(1);
		});

		test('the hotkey and Escape in a toast leave it open', async ({ page }) => {
			await button(page, `delete from ${name}`).click();
			await input(page).focus();
			await page.keyboard.press('F8');
			await focusIn(page, 'Deleted 1');
			await expect(popover(page)).toBeVisible();
			await page.keyboard.press('Escape');
			await expect(input(page)).toBeFocused();
			await expect(popover(page)).toBeVisible();
			await page.keyboard.press('Escape');
			await expect(popover(page)).toBeHidden();
			await expect(toasts(page)).toHaveCount(1);
		});

		test('opened after a toast, it is still under it', async ({ page }) => {
			await button(page, `delete from ${name}`).click();
			await page.keyboard.press('Escape');
			await expect(popover(page)).toBeHidden();
			await page.addStyleTag({
				content: '.popover { inset: 0 !important; width: 100vw; height: 100vh; margin: 0; }'
			});
			await button(page, name).click();
			await expect(popover(page)).toBeVisible();
			await button(page, 'Close Deleted 1').click();
			await expect(toasts(page)).toHaveCount(0);
			await expect(popover(page)).toBeVisible();
		});

		test('an action opens a dialog from where focus was before the toast', async ({
			page,
			browserName
		}) => {
			const ask = async () => {
				await button(page, `ask from ${name}`).dispatchEvent('click');
				await page.keyboard.press('F8');
				await expect(toasts(page).first()).toBeFocused();
				await tab(page, browserName);
				await expect(button(page, 'Undo')).toBeFocused();
				await page.keyboard.press('Enter');
				await expect(button(page, 'in upper')).toBeFocused();
			};
			// From inside the popover: it stays under the dialog, and gets focus back.
			await expect(toasts(page)).toHaveCount(0);
			await ask();
			await expect(popover(page)).toBeVisible();
			await page.keyboard.press('Escape');
			await expect(input(page)).toBeFocused();
			await expect(popover(page)).toBeVisible();

			// From below the popover: it closes, as for any dialog opened from there.
			const below = where === 'page' ? page : page.getByRole('dialog', { name: 'lower' });
			const text = below.getByRole('textbox', { name: 'text', exact: true });
			await text.first().focus();
			await ask();
			await expect(popover(page)).toBeHidden();
			await page.keyboard.press('Escape');
			await expect(text.first()).toBeFocused();
		});
	});
}
