import { expect, test, type Locator, type Page } from '@playwright/test';

const item = (page: Page, name: string) => page.getByRole('menuitem', { name });
const menus = (page: Page) => page.getByRole('menu');
const menu = (page: Page, name: string) => page.getByRole('menu', { name, exact: true });
const area = (page: Page, name = 'page') => page.getByTestId(name);
const log = (page: Page) => page.getByTestId('log');

/** Without the opening animation, which scales the box. */
const place = (menu: Locator) =>
	menu.evaluate((element: HTMLElement) => {
		const { offsetLeft: left, offsetTop: top, offsetWidth, offsetHeight } = element;
		return { left, top, right: left + offsetWidth, bottom: top + offsetHeight };
	});

async function rightClick(page: Page, target: Locator, x: number, y: number) {
	const box = (await target.boundingBox())!;
	const at = { x: Math.round(box.x + x), y: Math.round(box.y + y) };
	await page.mouse.click(at.x, at.y, { button: 'right' });
	return at;
}

/** What a browser sends for the menu key. Only Chromium sends it in a test, so this makes it. */
const menuKey = (target: Locator, init: { clientX?: number; clientY?: number; button?: number } = {}) =>
	target.evaluate((element, init) => {
		(element as HTMLElement).focus();
		const event = new PointerEvent('contextmenu', { bubbles: true, cancelable: true, ...init });
		return element.dispatchEvent(event);
	}, init);

/** Whether the browser's own menu would open. */
const watchNative = (page: Page) =>
	page.evaluate(() => {
		addEventListener('contextmenu', (event) => {
			document.body.dataset.native = String(!event.defaultPrevented);
			event.preventDefault();
		});
	});

let errors: Error[];
test.beforeEach(async ({ page }) => {
	errors = [];
	page.on('pageerror', (error) => errors.push(error));
	await page.goto('/context-menu', { waitUntil: 'networkidle' });
});
test.afterEach(() => expect(errors).toEqual([]));

test.describe('context menu', () => {
	test('a right click opens it at the pointer with nothing highlighted', async ({ page }) => {
		const at = await rightClick(page, area(page), 20, 30);
		await expect(menu(page, 'Page')).toBeFocused();
		expect(await place(menus(page))).toMatchObject({ left: at.x, top: at.y });
		await expect(page.locator('[data-highlighted]')).toHaveCount(0);
		await expect(area(page)).toHaveAttribute('data-context-menu', 'open');
		await item(page, 'Reload').click();
		await expect(menus(page)).toHaveCount(0);
		await expect(area(page)).toHaveAttribute('data-context-menu', 'closed');
		await expect(log(page)).toHaveText('open,closed,reload');
	});

	test('a right click elsewhere in the area moves it', async ({ page }) => {
		await rightClick(page, area(page), 200, 100);
		await expect(menu(page, 'Page')).toBeFocused();
		const at = await rightClick(page, area(page), 20, 30);
		await expect(menu(page, 'Page')).toBeFocused();
		await expect(menus(page)).toHaveCount(1);
		expect(await place(menus(page))).toMatchObject({ left: at.x, top: at.y });
		await page.keyboard.press('ArrowDown');
		await expect(item(page, 'Back')).toBeFocused();
	});

	test('a right click in another area opens only that menu', async ({ page }) => {
		await rightClick(page, area(page), 20, 30);
		await rightClick(page, area(page, 'folder'), 200, 10);
		await expect(menu(page, 'Folder')).toBeFocused();
		await expect(menus(page)).toHaveCount(1);
	});

	test('Control and a click opens and moves it on a Mac', async ({ page, browserName }) => {
		const mac = await page.evaluate(() => navigator.platform.startsWith('Mac'));
		test.skip(!mac || browserName === 'firefox', 'no contextmenu event');
		for (const [x, y] of [
			[200, 100],
			[20, 30]
		] as const) {
			const box = (await area(page).boundingBox())!;
			const at = { x: Math.round(box.x + x), y: Math.round(box.y + y) };
			await page.keyboard.down('Control');
			await page.mouse.click(at.x, at.y);
			await page.keyboard.up('Control');
			await expect(menu(page, 'Page')).toBeFocused();
			await expect
				.poll(() => place(menus(page)))
				.toMatchObject({ left: at.x, top: at.y });
		}
	});

	test('a click outside only closes, and the next one works', async ({ page }) => {
		await rightClick(page, area(page), 5, 5);
		const box = (await area(page, 'disabled').boundingBox())!;
		// At its right side, because the menu above can reach down over the left one.
		await page.mouse.click(box.x + box.width - 10, box.y + 10);
		await expect(menus(page)).toHaveCount(0);
		await page.getByRole('button', { name: 'Clicked 0' }).click();
		await expect(page.getByRole('button', { name: 'Clicked 1' })).toBeVisible();
	});

	test('the browser keeps its own menu outside the area and when disabled', async ({ page }) => {
		await watchNative(page);
		const native = page.locator('body');
		await rightClick(page, area(page), 20, 30);
		await expect(native).toHaveAttribute('data-native', 'false');
		await page.keyboard.press('Escape');
		await rightClick(page, area(page, 'disabled'), 20, 30);
		await expect(native).toHaveAttribute('data-native', 'true');
		await rightClick(page, area(page), 20, 30);
		await expect(native).toHaveAttribute('data-native', 'false');
		await page.keyboard.press('Escape');
		await rightClick(page, page.getByRole('heading'), 5, 5);
		await expect(native).toHaveAttribute('data-native', 'true');
		await expect(menus(page)).toHaveCount(0);
	});

	test('the innermost area wins, unless it is disabled', async ({ page }) => {
		await rightClick(page, page.getByRole('button', { name: 'Notes.txt' }), 5, 5);
		await expect(menu(page, 'Notes.txt')).toBeFocused();
		await expect(menus(page)).toHaveCount(1);
		await page.keyboard.press('Escape');
		await rightClick(page, page.getByRole('button', { name: 'Photo.png' }), 5, 5);
		await expect(menu(page, 'Folder')).toBeFocused();
		await expect(menus(page)).toHaveCount(1);
	});

	for (const [name, init] of [
		['no coordinates', { clientX: 0, clientY: 0 }],
		['coordinates', { clientX: 30, clientY: 40, button: 0 }]
	] as const) {
		test(`the menu key, with ${name}, opens it beside the focused element`, async ({ page }) => {
			const button = page.getByRole('button', { name: 'Clicked 0' });
			expect(await menuKey(button, init)).toBe(false);
			await expect(item(page, 'Back')).toBeFocused();
			const box = (await button.boundingBox())!;
			const { left, top } = await place(menus(page));
			expect(Math.abs(left - box.x)).toBeLessThanOrEqual(1);
			expect(Math.abs(top - (box.y + box.height + 4))).toBeLessThanOrEqual(1);
			await page.keyboard.press('Escape');
			await expect(button).toBeFocused();
		});
	}

	test('the real menu key opens it', async ({ page, browserName }) => {
		test.skip(browserName !== 'chromium', 'the others send nothing in a test');
		const button = page.getByRole('button', { name: 'Clicked 0' });
		await button.press('ContextMenu');
		await expect(item(page, 'Back')).toBeFocused();
		await page.keyboard.press('Enter');
		await expect(button).toBeFocused();
		await expect(log(page)).toHaveText('open,closed,back');
	});

	test('arrows go through items and submenus, and Escape closes one level', async ({ page }) => {
		await rightClick(page, area(page), 20, 30);
		await expect(menus(page)).toBeFocused();
		await page.keyboard.press('ArrowDown');
		await page.keyboard.press('ArrowDown');
		await expect(item(page, 'Reload')).toBeFocused();
		await page.keyboard.press('ArrowDown');
		await page.keyboard.press('ArrowRight');
		await expect(item(page, 'Save page…')).toBeFocused();
		await page.keyboard.press('Escape');
		await expect(item(page, 'More tools')).toBeFocused();
		await page.keyboard.press('Escape');
		await expect(menus(page)).toHaveCount(0);
	});

	test('checkbox and radio items keep it open and update the value', async ({ page }) => {
		await rightClick(page, area(page), 20, 30);
		await page.getByRole('menuitemcheckbox', { name: 'Show full URLs' }).click();
		const colm = page.getByRole('menuitemradio', { name: 'Colm Tuite' });
		await colm.click();
		await expect(colm).toHaveAttribute('aria-checked', 'true');
		await expect(page.getByTestId('view')).toHaveText('true true colm');
		await expect(menus(page)).toHaveCount(1);
	});

	test('right to left opens it to the left of the pointer', async ({ page }) => {
		const at = await rightClick(page, area(page, 'rtl'), 300, 20);
		await expect(menus(page)).toBeFocused();
		expect(await place(menus(page))).toMatchObject({ right: at.x, top: at.y });
		await page.keyboard.press('End');
		await page.keyboard.press('ArrowLeft');
		await expect(item(page, 'ثلاثة')).toBeFocused();
		await expect(menus(page).nth(1)).toHaveAttribute('data-side', 'left');
	});

	test('it stays on screen at the edges, and where neither side has room', async ({ page }) => {
		await rightClick(page, area(page), 20, 30);
		const { top, bottom } = await place(menus(page));
		const height = bottom - top;
		await page.keyboard.press('Escape');
		for (const size of [
			{ width: 340, height: 700 },
			{ width: 340, height: height + 20 },
			{ width: 340, height: height - 40 }
		]) {
			await page.setViewportSize(size);
			await area(page).scrollIntoViewIfNeeded();
			const box = (await area(page).boundingBox())!;
			// Clear of the scrollbars.
			const y = Math.min(box.y + box.height, size.height) - 20;
			for (const open of [
				() => page.mouse.click(size.width - 20, y, { button: 'right' }),
				() => menuKey(page.getByRole('button', { name: 'Clicked 0' }))
			]) {
				await open();
				await expect(menus(page)).toHaveCount(1);
				await expect(async () => {
					const at = await place(menus(page));
					expect(at.left).toBeGreaterThanOrEqual(0);
					expect(at.top).toBeGreaterThanOrEqual(0);
					expect(at.right).toBeLessThanOrEqual(size.width);
					expect(at.bottom).toBeLessThanOrEqual(size.height);
				}).toPass({ timeout: 2000 });
				await page.keyboard.press('Escape');
				await expect(menus(page)).toHaveCount(0);
			}
		}
	});
});

test.describe('touch', () => {
	test.skip(({ browserName }) => browserName !== 'chromium', 'real touches need Chromium');
	test.use({ hasTouch: true, isMobile: true, viewport: { width: 800, height: 700 } });

	async function finger(page: Page) {
		const cdp = await page.context().newCDPSession(page);
		const send = (type: 'touchStart' | 'touchMove' | 'touchEnd', points: { x: number; y: number }[]) =>
			cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points });
		return {
			down: (...points: { x: number; y: number }[]) => send('touchStart', points),
			move: (x: number, y: number) => send('touchMove', [{ x, y }]),
			up: () => send('touchEnd', [])
		};
	}
	const centre = async (target: Locator) => {
		const box = (await target.boundingBox())!;
		return { x: Math.round(box.x + box.width / 2), y: Math.round(box.y + box.height / 2) };
	};
	// A simulated touch sends no `contextmenu`, like iOS. Android sends one while the finger is down.
	for (const sentBy of ['the area', 'the browser']) {
		test(`a long press opens it and lifting keeps it, with the event from ${sentBy}`, async ({ page }) => {
			const at = await centre(page.getByRole('button', { name: 'Clicked 0' }));
			const touch = await finger(page);
			await touch.down(at);
			if (sentBy === 'the browser') {
				await page.evaluate(({ x: clientX, y: clientY }) => {
					const init = { bubbles: true, cancelable: true, pointerType: 'touch', clientX, clientY };
					document
						.elementFromPoint(clientX, clientY)!
						.dispatchEvent(new PointerEvent('contextmenu', init));
				}, at);
			}
			await expect(menu(page, 'Page')).toBeFocused();
			expect(await place(menus(page))).toMatchObject({ left: at.x, top: at.y });
			await page.waitForTimeout(700);
			await touch.up();
			await page.waitForTimeout(500);
			await expect(menus(page)).toHaveCount(1);
			await expect(log(page)).toHaveText('open');
			await expect(page.getByRole('button', { name: 'Clicked 0' })).toBeAttached();
			await item(page, 'Reload').tap();
			await expect(log(page)).toHaveText('open,closed,reload');
		});
	}

	test('a tap outside closes it again', async ({ page }) => {
		const touch = await finger(page);
		await touch.down(await centre(page.getByText('A folder, with a menu of its own')));
		await expect(menu(page, 'Folder')).toBeFocused();
		await touch.up();
		await page.getByRole('heading').tap();
		await expect(menus(page)).toHaveCount(0);
	});

	test('a long press opens only the innermost area', async ({ page }) => {
		const touch = await finger(page);
		await touch.down(await centre(page.getByRole('button', { name: 'Notes.txt' })));
		await page.waitForTimeout(700);
		await expect(menu(page, 'Notes.txt')).toBeFocused();
		await expect(menus(page)).toHaveCount(1);
		await touch.up();
		await expect(menus(page)).toHaveCount(1);
	});

	test('a tap, a scroll, two fingers and a disabled area do not open it', async ({ page }) => {
		await page.getByRole('button', { name: 'Clicked 0' }).tap();
		await expect(page.getByRole('button', { name: 'Clicked 1' })).toBeVisible();
		const touch = await finger(page);
		const at = await centre(area(page));

		await touch.down(at);
		await touch.move(at.x, at.y - 30);
		await page.waitForTimeout(700);
		await touch.up();

		await touch.down(at);
		await touch.down(at, { x: at.x + 40, y: at.y });
		await page.waitForTimeout(700);
		await touch.up();

		await touch.down(await centre(area(page, 'disabled')));
		await page.waitForTimeout(700);
		await touch.up();
		await expect(menus(page)).toHaveCount(0);
		await expect(log(page)).toHaveText('');
	});
});
