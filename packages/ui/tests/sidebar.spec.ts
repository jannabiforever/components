import { expect, test, type Page } from '@playwright/test';

const wide = { width: 1024, height: 700 };
const narrow = { width: 390, height: 700 };
const settled = (page: Page) =>
	expect
		.poll(() => page.evaluate(() => document.getAnimations().length), { intervals: [20] })
		.toBe(0);
const goto = (page: Page) => page.goto('/sidebar', { waitUntil: 'networkidle' });
const panel = (page: Page) => page.getByRole('navigation', { name: 'Main' });
const sheet = (page: Page) => page.getByRole('dialog', { name: 'Main' });
const state = (page: Page) => page.getByTestId('state');
const changes = (page: Page) => page.locator('output').first();
// Not in the sheet, and not the rail, which has the same name.
const trigger = (page: Page) =>
	page.locator('.page').getByRole('button', { name: 'Toggle sidebar' });

test.describe('on a wide screen', () => {
	test.use({ viewport: wide });
	test.beforeEach(({ page }) => goto(page));

	test('offcanvas slides away, and cannot be reached there', async ({ page }) => {
		await expect(trigger(page)).toHaveAttribute('aria-expanded', 'true');
		const before = (await page.locator('.page').boundingBox())!;
		await trigger(page).click();
		await expect(trigger(page)).toHaveAttribute('aria-expanded', 'false');
		await settled(page);
		await expect(panel(page)).toHaveAttribute('inert');
		await expect(panel(page)).not.toBeInViewport();
		const after = (await page.locator('.page').boundingBox())!;
		expect(before.x - after.x).toBe(256);
		await page.keyboard.press('Shift+Tab');
		expect(await panel(page).evaluate((nav) => nav.contains(document.activeElement))).toBe(false);
		await trigger(page).click();
		await expect(panel(page)).toBeVisible();
		await expect(changes(page)).toHaveText('user:trigger collapsed, user:trigger expanded');
	});

	test('icon keeps the rows, with their names', async ({ page }) => {
		await page.getByRole('combobox', { name: /^Collapse/ }).selectOption('icon');
		await trigger(page).click();
		await settled(page);
		expect((await panel(page).boundingBox())!.width).toBe(48);
		const link = panel(page).getByRole('link', { name: 'Calendar' });
		expect((await link.boundingBox())!).toMatchObject({ width: 32, height: 32 });
		await expect(link).toHaveAttribute('aria-current', 'page');
		await expect(panel(page).getByText('Application')).toBeHidden();
		await expect(panel(page).getByRole('link', { name: 'Theming' })).toHaveCount(0);
	});

	test('icons have tooltips on the free side, and rows with text do not', async ({ page }) => {
		await page.getByRole('combobox', { name: /^Collapse/ }).selectOption('icon');
		const link = panel(page).getByRole('link', { name: 'Search' });
		const tip = page.locator('[role="tooltip"]:popover-open');
		await link.hover();
		await expect(page.getByRole('tooltip', { includeHidden: true })).toHaveCount(0);
		await trigger(page).click();
		await settled(page);
		for (const side of ['left', 'right'] as const) {
			await page.getByRole('combobox', { name: /^Side/ }).selectOption(side);
			await settled(page);
			await link.hover();
			await expect(tip).toHaveText('Search');
			const [row, box] = [(await link.boundingBox())!, (await tip.boundingBox())!];
			expect(box.x > row.x, side).toBe(side === 'left');
			await page.mouse.move(500, 5);
			await expect(tip).toHaveCount(0);
		}
		// Keyboard focus shows it too, and it goes away with the strip of icons.
		await panel(page).getByRole('button', { name: 'Acme Inc' }).focus();
		await page.keyboard.press('Tab');
		await expect(tip).toHaveText('Search');
		await page.keyboard.press('ControlOrMeta+b');
		await expect(state(page)).toHaveText('wide expanded');
		await expect(tip).toHaveCount(0);
	});

	test('the rail toggles it, and Tab skips it', async ({ page }) => {
		const rail = page.locator('button[title="Toggle sidebar"]');
		await expect(rail).toHaveAttribute('tabindex', '-1');
		await rail.click();
		await settled(page);
		await expect(state(page)).toHaveText('wide collapsed');
		await rail.click();
		await expect(state(page)).toHaveText('wide expanded');
		await expect(changes(page)).toHaveText('user:rail collapsed, user:rail expanded');
	});

	test('the shortcut works, also with a Korean layout, but not under a dialog', async ({ page }) => {
		await page.keyboard.press('ControlOrMeta+b');
		await expect(state(page)).toHaveText('wide collapsed');
		await page.evaluate(() => {
			const apple = /Mac/.test(navigator.platform);
			const keys = { key: 'ㅠ', code: 'KeyB', ctrlKey: !apple, metaKey: apple, bubbles: true };
			document.body.dispatchEvent(new KeyboardEvent('keydown', keys));
		});
		await expect(state(page)).toHaveText('wide expanded');
		await page.keyboard.press('ControlOrMeta+Shift+b');
		await page.getByRole('button', { name: 'open dialog' }).click();
		await page.keyboard.press('ControlOrMeta+b');
		await expect(state(page)).toHaveText('wide expanded');
	});

	test('the app can toggle it, and is not told about that', async ({ page }) => {
		await page.getByRole('button', { name: 'app toggle' }).click();
		await expect(state(page)).toHaveText('wide collapsed');
		await expect(changes(page)).toBeEmpty();
	});

	test('it sits on the side it is given, in both directions of text', async ({ page }) => {
		for (const dir of ['ltr', 'rtl']) {
			await page.evaluate((dir) => (document.documentElement.dir = dir), dir);
			for (const side of ['left', 'right'] as const) {
				await page.getByRole('combobox', { name: /^Side/ }).selectOption(side);
				await settled(page);
				const bar = (await panel(page).boundingBox())!;
				const content = (await page.locator('.page').boundingBox())!;
				expect(bar.x < content.x, `${dir} ${side}`).toBe(side === 'left');
			}
		}
	});
});

test.describe('on a narrow screen', () => {
	test.use({ viewport: narrow });
	test.beforeEach(({ page }) => goto(page));

	test('it is a sheet, which gives focus back', async ({ page }) => {
		await expect(panel(page)).toHaveCount(0);
		await expect(state(page)).toHaveText('narrow closed');
		await trigger(page).focus();
		await page.keyboard.press('Enter');
		await settled(page);
		await expect(sheet(page)).toBeVisible();
		expect(await sheet(page).boundingBox()).toMatchObject({ x: 0, width: 288, height: 700 });
		await page.keyboard.press('Escape');
		await expect(sheet(page)).toHaveCount(0);
		await expect(trigger(page)).toBeFocused();
		await expect(changes(page)).toHaveText('user:trigger open, user:dismiss closed');
	});

	test('following a link closes it, and opening in a new tab does not', async ({ page }) => {
		await trigger(page).click();
		const link = sheet(page).getByRole('link', { name: 'Search' });
		await link.evaluate((link) =>
			// Untrusted, so that no tab opens.
			link.dispatchEvent(new MouseEvent('click', { ctrlKey: true, bubbles: true, cancelable: true }))
		);
		await page.waitForTimeout(50);
		await expect(state(page)).toHaveText('narrow open');
		await link.click();
		await expect(state(page)).toHaveText('narrow closed');
		await expect(page).toHaveURL(/#search$/);
		await expect(changes(page)).toHaveText('user:trigger open, user:follow closed');
	});

	test('the shortcut closes its own sheet', async ({ page }) => {
		await page.keyboard.press('ControlOrMeta+b');
		await expect(state(page)).toHaveText('narrow open');
		await page.keyboard.press('ControlOrMeta+b');
		await expect(state(page)).toHaveText('narrow closed');
	});
});

test('a resize closes the sheet, and the wide view is as before', async ({ page }) => {
	await page.setViewportSize(wide);
	await goto(page);
	await trigger(page).click();
	await page.setViewportSize(narrow);
	await expect(state(page)).toHaveText('narrow closed');
	await trigger(page).click();
	await expect(sheet(page)).toBeVisible();
	await page.setViewportSize(wide);
	await expect(state(page)).toHaveText('wide collapsed');
	await expect(sheet(page)).toHaveCount(0);
	await expect(changes(page)).toHaveText(
		'user:trigger collapsed, browser:narrow closed, user:trigger open, browser:widen collapsed'
	);
});

test('before the page is interactive, a phone does not show the wide sidebar', async ({ browser }) => {
	const context = await browser.newContext({ javaScriptEnabled: false, viewport: narrow });
	const page = await context.newPage();
	await page.goto('/sidebar');
	await expect(page.getByTestId('state')).toBeVisible();
	await expect(panel(page)).toHaveCount(0);
	await context.close();
});
