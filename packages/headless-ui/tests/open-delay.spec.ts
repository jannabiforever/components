import { expect, test, type Page } from '@playwright/test';

// The demo opens after 400 ms, closes after 300 ms, and its group skips the open delay for 300 ms.
// The clock is a fake one, so that a slow machine changes nothing.
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const popup = (page: Page, name: string) => page.getByText(`popup ${name}`);
const away = (page: Page) => page.mouse.move(700, 600);
const wait = (page: Page, ms: number) => page.clock.runFor(ms);
const tab = (browserName: string) => (browserName === 'webkit' ? 'Alt+Tab' : 'Tab');

test.beforeEach(async ({ page }) => {
	await page.clock.install({ time: 0 });
	await page.goto('/open-delay', { waitUntil: 'networkidle' });
	await page.clock.pauseAt(600_000);
});

async function openByPointer(page: Page, name: string) {
	await button(page, name).hover();
	await wait(page, 400);
	await expect(popup(page, name.toLowerCase())).toBeVisible();
}

test('waits before it opens and before it closes', async ({ page }) => {
	await button(page, 'One').hover();
	await wait(page, 390);
	await expect(popup(page, 'one')).toBeHidden();
	await wait(page, 10);
	await expect(popup(page, 'one')).toBeVisible();
	await away(page);
	await wait(page, 290);
	await expect(popup(page, 'one')).toBeVisible();
	await wait(page, 10);
	await expect(popup(page, 'one')).toBeHidden();
});

test('a pointer that only passes over opens nothing', async ({ page }) => {
	await button(page, 'One').hover();
	await wait(page, 200);
	await away(page);
	await wait(page, 1000);
	await expect(popup(page, 'one')).toBeHidden();
});

test('stays open while the pointer crosses the gap and rests on the popup', async ({ page }) => {
	await openByPointer(page, 'One');
	const [from, to] = [await button(page, 'One').boundingBox(), await popup(page, 'one').boundingBox()];
	await page.mouse.move(from!.x + 10, (from!.y + from!.height + to!.y) / 2);
	await wait(page, 200);
	await popup(page, 'one').hover({ position: { x: 5, y: 5 } });
	await wait(page, 5000);
	await expect(popup(page, 'one')).toBeVisible();
	await button(page, 'One').hover();
	await wait(page, 5000);
	await expect(popup(page, 'one')).toBeVisible();
	await away(page);
	await wait(page, 300);
	await expect(popup(page, 'one')).toBeHidden();
});

test('a delay can change', async ({ page }) => {
	await page.getByLabel('Close delay').fill('1000');
	await openByPointer(page, 'One');
	await away(page);
	await wait(page, 900);
	await expect(popup(page, 'one')).toBeVisible();
	await wait(page, 100);
	await expect(popup(page, 'one')).toBeHidden();
});

test.describe('focus', () => {
	test('from the keyboard opens at once, and holds it without the pointer', async ({
		page,
		browserName
	}) => {
		await page.keyboard.press(tab(browserName));
		await expect(button(page, 'One')).toBeFocused();
		await expect(popup(page, 'one')).toBeVisible();
		await button(page, 'One').hover();
		await away(page);
		await wait(page, 5000);
		await expect(popup(page, 'one')).toBeVisible();
		await button(page, 'One').blur();
		await wait(page, 300);
		await expect(popup(page, 'one')).toBeHidden();
	});

	test('that moves into the popup keeps it open', async ({ page, browserName }) => {
		await page.keyboard.press(tab(browserName));
		await button(page, 'inside one').focus();
		await wait(page, 5000);
		await expect(popup(page, 'one')).toBeVisible();
		await button(page, 'inside one').blur();
		await wait(page, 300);
		await expect(popup(page, 'one')).toBeHidden();
	});

	test('from a mouse click does not open it, nor does a key after that', async ({ page }) => {
		await button(page, 'One').click();
		await away(page);
		await wait(page, 1000);
		await page.keyboard.press('Shift');
		await page.keyboard.press('Escape');
		await wait(page, 1000);
		await expect(popup(page, 'one')).toBeHidden();
	});
});

test.describe('in a group', () => {
	test('the next one opens at once, in place of the one before', async ({ page }) => {
		await openByPointer(page, 'One');
		await button(page, 'Two').hover();
		await expect(popup(page, 'two')).toBeVisible();
		await expect(popup(page, 'one')).toBeHidden();
	});

	test('the next one opens at once for a while after the last one closed', async ({ page }) => {
		await openByPointer(page, 'One');
		await away(page);
		await wait(page, 300);
		await expect(popup(page, 'one')).toBeHidden();
		await wait(page, 200);
		await button(page, 'Two').hover();
		await expect(popup(page, 'two')).toBeVisible();
		await away(page);
		await wait(page, 300);
		await expect(popup(page, 'two')).toBeHidden();
		await wait(page, 310);
		await button(page, 'One').hover();
		await wait(page, 100);
		await expect(popup(page, 'one')).toBeHidden();
	});

	test('one outside it waits, and does not close the others', async ({ page }) => {
		await button(page, 'open()').click();
		await button(page, 'Alone').hover();
		await wait(page, 390);
		await expect(popup(page, 'alone')).toBeHidden();
		await wait(page, 10);
		await expect(popup(page, 'alone')).toBeVisible();
		await expect(popup(page, 'one')).toBeVisible();
	});
});

test('two triggers of one popup hand it over', async ({ page }) => {
	await openByPointer(page, 'One');
	await button(page, 'One again').hover();
	await wait(page, 5000);
	await expect(popup(page, 'one')).toBeVisible();
});

test('one Escape closes the latest one, and a held one counts once', async ({ page }) => {
	await openByPointer(page, 'Alone');
	await popup(page, 'alone').hover({ position: { x: 5, y: 5 } });
	await button(page, 'inside alone').hover();
	await wait(page, 10);
	await expect(popup(page, 'nested')).toBeVisible();
	for (let i = 0; i < 3; i++) await page.keyboard.down('Escape');
	await page.keyboard.up('Escape');
	await expect(popup(page, 'nested')).toBeHidden();
	await expect(popup(page, 'alone')).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(popup(page, 'alone')).toBeHidden();
	// The pointer is still on the page where it was, but was told to go.
	await wait(page, 5000);
	await expect(popup(page, 'alone')).toBeHidden();
});

test('the app opens and closes it at once', async ({ page }) => {
	await button(page, 'open()').click();
	await expect(popup(page, 'one')).toBeVisible();
	await button(page, 'close()').click();
	await expect(popup(page, 'one')).toBeHidden();
});

test('removing the trigger in use closes it at once', async ({ page }) => {
	await openByPointer(page, 'One');
	// Not on the trigger, because the one beside it would slide under the pointer.
	await popup(page, 'one').hover({ position: { x: 5, y: 5 } });
	await page.getByLabel('Remove One').evaluate((input: HTMLInputElement) => input.click());
	await expect(popup(page, 'one')).toBeHidden();
});

test('touch never opens it', async ({ browser }) => {
	const context = await browser.newContext({ hasTouch: true });
	const page = await context.newPage();
	await page.goto('/open-delay', { waitUntil: 'networkidle' });
	await button(page, 'One').tap();
	await page.waitForTimeout(700);
	await expect(popup(page, 'one')).toBeHidden();
	await context.close();
});
