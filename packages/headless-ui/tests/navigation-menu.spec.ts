import { expect, test, type Page } from '@playwright/test';

const trigger = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const link = (page: Page, name: string) => page.getByRole('link', { name, exact: true });
/** Longer than any delay on the page. */
const settle = (page: Page) => page.waitForTimeout(500);
const away = (page: Page) => page.mouse.move(700, 600);

/** Which panel is open, by the handle and by what is on the screen. */
async function expectOpen(page: Page, name: 'products' | 'company' | 'none') {
	await expect(page.locator('output')).toHaveText(name);
	await expect(link(page, 'chairs')).toBeVisible({ visible: name === 'products' });
	await expect(link(page, 'about')).toBeVisible({ visible: name === 'company' });
	for (const [button, value] of [
		['Products', 'products'],
		['Company', 'company']
	] as const) {
		await expect(trigger(page, button)).toHaveAttribute('aria-expanded', String(name === value));
	}
}

test.beforeEach(async ({ page }) => {
	await page.goto('/navigation-menu', { waitUntil: 'networkidle' });
});

test.describe('without JavaScript', () => {
	test.use({ javaScriptEnabled: false });
	test('every link is there, and the triggers still work', async ({ page }) => {
		await expect(page.locator('nav').first().locator('a')).toHaveCount(7);
		await expect(link(page, 'chairs')).toBeHidden();
		await trigger(page, 'Products').click();
		await expect(link(page, 'chairs')).toBeVisible();
		await link(page, 'chairs').click();
		await expect(page).toHaveURL(/at=chairs/);
	});
});

test('a panel opened before JavaScript loaded stays open, and then closes', async ({ page }) => {
	let load = () => {};
	const loading = new Promise<void>((resolve) => (load = resolve));
	await page.route('**/.svelte-kit/generated/**', async (route) => {
		await loading;
		await route.continue();
	});
	await page.goto('/navigation-menu', { waitUntil: 'commit' });
	await trigger(page, 'Products').click();
	await expect(link(page, 'chairs')).toBeVisible();
	await expect(trigger(page, 'Products')).not.toHaveAttribute('aria-expanded', /./);
	load();
	await expectOpen(page, 'products');
	await trigger(page, 'Products').click();
	await expectOpen(page, 'none');
});

test('is a named navigation with a list, buttons and links', async ({ page }) => {
	const nav = page.getByRole('navigation', { name: 'Main', exact: true });
	await expect(nav.locator('> ul > li:visible')).toHaveCount(3);
	const id = await trigger(page, 'Products').getAttribute('aria-controls');
	await expect(page.locator(`[id="${id}"]`)).toContainText('All products');
	await expect(page.getByRole('menu')).toHaveCount(0);
});

test.describe('the pointer', () => {
	test('opens after a delay, crosses the gap, and closes by leaving', async ({ page }) => {
		await trigger(page, 'Products').hover();
		await expectOpen(page, 'products');
		await link(page, 'tables').hover();
		await settle(page);
		await expectOpen(page, 'products');
		await away(page);
		await expectOpen(page, 'none');
	});

	test('passing over a trigger opens nothing', async ({ page }) => {
		await trigger(page, 'Products').hover();
		await away(page);
		await settle(page);
		await expectOpen(page, 'none');
	});

	test('switches at once while a panel is open', async ({ page }) => {
		await trigger(page, 'Products').hover();
		await expectOpen(page, 'products');
		// The time of the event itself, so that a slow machine changes nothing.
		const open = await trigger(page, 'Company').evaluate(async (node) => {
			node.parentElement!.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }));
			await new Promise(requestAnimationFrame);
			return [...document.querySelectorAll(':popover-open')].map((panel) => panel.textContent);
		});
		expect(open).toEqual([expect.stringContaining('about')]);
	});

	test('a click keeps what hover has just opened, and the next one closes it', async ({ page }) => {
		await trigger(page, 'Products').hover();
		await expectOpen(page, 'products');
		await trigger(page, 'Products').click();
		await expectOpen(page, 'products');
		await trigger(page, 'Products').click();
		await expectOpen(page, 'none');
		await settle(page);
		await expectOpen(page, 'none');
		// It starts over.
		await away(page);
		await trigger(page, 'Products').hover();
		await expectOpen(page, 'products');
		await trigger(page, 'Products').click();
		await expectOpen(page, 'products');
	});

	test('a click does not wait for the delay', async ({ page }) => {
		const expanded = await trigger(page, 'Products').evaluate(async (node: HTMLElement) => {
			node.parentElement!.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }));
			node.click();
			await new Promise(requestAnimationFrame);
			return node.getAttribute('aria-expanded');
		});
		expect(expanded).toBe('true');
	});

	test('does not close a panel that has visible focus', async ({ page }) => {
		await trigger(page, 'Products').focus();
		await page.keyboard.press('ArrowDown');
		await link(page, 'tables').hover();
		await away(page);
		await settle(page);
		await expectOpen(page, 'products');
	});
});

test.describe('the keyboard', () => {
	test('focus opens nothing, and Enter and Space open and close', async ({ page }) => {
		await trigger(page, 'Products').focus();
		await settle(page);
		await expectOpen(page, 'none');
		for (const key of ['Enter', 'Space']) {
			await page.keyboard.press(key);
			await expectOpen(page, 'products');
			await expect(trigger(page, 'Products')).toBeFocused();
			await page.keyboard.press(key);
			await expectOpen(page, 'none');
		}
	});

	test('Tab goes into the open panel, then on to the next item, which closes it', async ({
		page,
		browserName
	}) => {
		// Safari skips links without Alt.
		const tab = browserName === 'webkit' ? 'Alt+Tab' : 'Tab';
		await trigger(page, 'Products').focus();
		await page.keyboard.press('Enter');
		await page.keyboard.press(tab);
		await expect(link(page, 'chairs')).toBeFocused();
		await page.keyboard.press(`Shift+${tab}`);
		await expect(trigger(page, 'Products')).toBeFocused();
		await settle(page);
		await expectOpen(page, 'products');
		for (const name of ['chairs', 'tables', 'lamps']) {
			await page.keyboard.press(tab);
			await expect(link(page, name)).toBeFocused();
		}
		await page.keyboard.press(tab);
		await expect(trigger(page, 'Company')).toBeFocused();
		await expectOpen(page, 'none');
		await page.keyboard.press(tab);
		await expect(link(page, 'prices')).toBeFocused();
	});

	test('Down enters the panel and moves in it, and Escape goes back', async ({ page }) => {
		await trigger(page, 'Products').focus();
		await page.keyboard.press('ArrowDown');
		await expect(link(page, 'chairs')).toBeFocused();
		await page.keyboard.press('ArrowDown');
		await expect(link(page, 'tables')).toBeFocused();
		await page.keyboard.press('End');
		await expect(link(page, 'lamps')).toBeFocused();
		await page.keyboard.press('ArrowDown');
		await expect(link(page, 'chairs')).toBeFocused();
		await page.keyboard.press('ArrowUp');
		await expect(link(page, 'lamps')).toBeFocused();
		await page.keyboard.press('Escape');
		await expectOpen(page, 'none');
		await expect(trigger(page, 'Products')).toBeFocused();
	});

	test('left and right go along the bar, past what is hidden', async ({ page }) => {
		await trigger(page, 'Products').focus();
		for (const control of [trigger(page, 'Company'), link(page, 'prices')]) {
			await page.keyboard.press('ArrowRight');
			await expect(control).toBeFocused();
		}
		await page.keyboard.press('ArrowRight');
		await expect(trigger(page, 'Products')).toBeFocused();
		await page.keyboard.press('ArrowLeft');
		await expect(link(page, 'prices')).toBeFocused();
		await page.keyboard.press('Home');
		await expect(trigger(page, 'Products')).toBeFocused();
	});

	test('the arrow keys can stop at the ends', async ({ page }) => {
		await trigger(page, 'One').focus();
		await page.keyboard.press('ArrowLeft');
		await expect(trigger(page, 'One')).toBeFocused();
		await page.keyboard.press('ArrowRight');
		await page.keyboard.press('ArrowRight');
		await expect(trigger(page, 'Two')).toBeFocused();
	});

	test('the arrow keys follow the reading direction', async ({ page }) => {
		await trigger(page, 'واحد').focus();
		await page.keyboard.press('ArrowLeft');
		await expect(trigger(page, 'اثنان')).toBeFocused();
		await page.keyboard.press('ArrowRight');
		await expect(trigger(page, 'واحد')).toBeFocused();
	});
});

test('with `on: click`, hover opens nothing and outside clicks can be ignored', async ({ page }) => {
	await trigger(page, 'One').hover();
	await settle(page);
	await expect(link(page, 'first')).toBeHidden();
	await trigger(page, 'One').click();
	await expect(link(page, 'first')).toBeVisible();
	await away(page);
	await page.getByLabel('Search').click();
	await settle(page);
	await expect(link(page, 'first')).toBeVisible();
	await trigger(page, 'Two').click();
	await expect(link(page, 'second')).toBeVisible();
	await expect(link(page, 'first')).toBeHidden();
	await link(page, 'second').click();
	await expect(page).toHaveURL(/at=second/);
	await expect(link(page, 'second')).toBeVisible();
	await trigger(page, 'Two').click();
	await expect(link(page, 'second')).toBeHidden();
});

test.describe('touch', () => {
	test.use({ hasTouch: true });
	test('opens and closes by a tap, and by a tap outside', async ({ page }) => {
		await trigger(page, 'Products').tap();
		await settle(page);
		await expectOpen(page, 'products');
		await trigger(page, 'Products').tap();
		await expectOpen(page, 'none');
		await trigger(page, 'Company').tap();
		await expectOpen(page, 'company');
		await page.touchscreen.tap(700, 600);
		await expectOpen(page, 'none');
	});
});

test.describe('client navigation', () => {
	test('choosing a link closes the panel and marks the page', async ({ page }) => {
		await page.evaluate(() => Object.assign(window, { same: true }));
		await trigger(page, 'Products').click();
		await link(page, 'tables').click();
		await expect(page).toHaveURL(/at=tables/);
		await expectOpen(page, 'none');
		await settle(page);
		await expectOpen(page, 'none');
		expect(await page.evaluate(() => 'same' in window)).toBe(true);
		await trigger(page, 'Company').click();
		await trigger(page, 'Products').click();
		await expect(link(page, 'tables')).toHaveAttribute('aria-current', 'page');
		// `onNavigate(menu.close)` covers what is not a link in the panel.
		await page.goBack();
		await expectOpen(page, 'none');
	});

	test('a link opened in another tab leaves the panel open', async ({ page }) => {
		await trigger(page, 'Products').click();
		await link(page, 'tables').evaluate((node) => {
			addEventListener('click', (event) => event.preventDefault());
			node.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, ctrlKey: true }));
		});
		await settle(page);
		await expectOpen(page, 'products');
	});
});

test('the app can open a panel, and removing the item closes it', async ({ page }) => {
	await trigger(page, 'Remove company soon').click();
	await trigger(page, 'Open company').click();
	await expectOpen(page, 'company');
	await expect(trigger(page, 'Company')).toHaveCount(0);
	await expect(page.locator('output')).toHaveText('none');
	await trigger(page, 'Products').click();
	await expect(link(page, 'chairs')).toBeVisible();
});
