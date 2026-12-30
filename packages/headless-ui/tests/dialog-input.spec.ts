import { expect, test, type Page } from '@playwright/test';

const headings = (page: Page) => page.locator('dialog[open] h2');

/** Waits a moment first, so that a dialog that closes late is caught too. */
async function expectOpen(page: Page, ...names: string[]) {
	await page.waitForTimeout(100);
	await expect(headings(page)).toHaveText(names);
}

test.beforeEach(async ({ page }) => {
	await page.goto('/dialog/input', { waitUntil: 'networkidle' });
	await page.getByRole('button', { name: 'open', exact: true }).click();
	await expect(headings(page)).toHaveText(['dialog']);
});

test('Escape that ends an IME composition does not close it', async ({ page, browserName }) => {
	test.skip(browserName !== 'chromium', 'Playwright can only compose text in Chromium');
	await page.getByLabel('name').click();
	const client = await page.context().newCDPSession(page);
	await client.send('Input.imeSetComposition', { text: '하', selectionStart: 1, selectionEnd: 1 });
	await page.keyboard.press('Escape');
	await expectOpen(page, 'dialog');

	await client.send('Input.insertText', { text: '하' });
	await page.keyboard.press('Escape');
	await expectOpen(page);
});

test('Escape that Safari sends just after a composition does not close it', async ({ page }) => {
	// Safari ends the composition first, so only the old key code tells that it was the IME's.
	await page.getByLabel('name').evaluate((input) => {
		const init = { key: 'Escape', keyCode: 229, bubbles: true, cancelable: true };
		input.dispatchEvent(new KeyboardEvent('keydown', init));
	});
	await expectOpen(page, 'dialog');
});

test('Escape that a control inside handles never closes it, however often', async ({ page }) => {
	await page.getByLabel('handles Escape').click();
	for (let i = 0; i < 4; i++) await page.keyboard.press('Escape');
	await expectOpen(page, 'dialog');
});

test('cancelling a file picker inside does not close it', async ({ page }) => {
	await page
		.getByLabel('file')
		.evaluate((input) => input.dispatchEvent(new Event('cancel', { bubbles: true })));
	await expectOpen(page, 'dialog');
});

test('selecting text and releasing outside does not close it', async ({ page }) => {
	const text = await page.getByText('Some text to select').boundingBox();
	if (!text) throw new Error('no text');
	await page.mouse.move(text.x + 5, text.y + text.height / 2);
	await page.mouse.down();
	await page.mouse.move(3, 3, { steps: 5 });
	await page.mouse.up();
	await expectOpen(page, 'dialog');
});

test('focus stays inside after a click on something that takes no focus', async ({ page }) => {
	const focusInside = () =>
		page.evaluate(() => document.activeElement?.closest('dialog[open]') != null);
	await page.getByLabel('name').click();
	await page.getByText('Some text to select').click();
	expect(await focusInside()).toBe(true);
	await page.mouse.click(3, 3);
	expect(await focusInside()).toBe(true);
	await expectOpen(page, 'dialog');
	await page.keyboard.press('Escape');
	await expect(page.getByRole('button', { name: 'open', exact: true })).toBeFocused();
});

// The Android back gesture is a close request without a key. `requestClose` is the nearest thing
// that a desktop browser can do.
test('a close request without a key follows the Escape rules', async ({ page }) => {
	const request = () =>
		page.locator('dialog[open]').evaluate((dialog: HTMLDialogElement) => dialog.requestClose());
	await page.getByRole('button', { name: 'open popover' }).click();
	await expect(headings(page)).toHaveText(['dialog', 'popover']);
	await request();
	await expectOpen(page, 'dialog');
	await request();
	await expectOpen(page);
});
