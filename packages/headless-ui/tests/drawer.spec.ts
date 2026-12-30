import { expect, test, type Page } from '@playwright/test';

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const drawer = (page: Page) => page.locator('dialog');

async function open(page: Page, which: 'plain' | 'snapping', query = '') {
	await page.goto(`/drawer?${query}`, { waitUntil: 'networkidle' });
	await button(page, `open ${which}`).click();
	await settled(page);
}

/** Waits until nothing moves. */
const settled = (page: Page) =>
	expect
		.poll(() => page.evaluate(() => document.getAnimations().length), { intervals: [20] })
		.toBe(0);

const box = async (page: Page) => (await drawer(page).first().boundingBox())!;
const screen = (page: Page) => page.viewportSize()!;

/** How much of the bottom drawer shows. */
const shown = async (page: Page) => screen(page).height - (await box(page)).y;

/** Drags the handle with a mouse. Waiting before letting go leaves no speed. */
async function dragHandle(page: Page, dx: number, dy: number) {
	const handle = (await page.locator('[data-drawer-handle]').boundingBox())!;
	const x = handle.x + handle.width / 2;
	const y = handle.y + handle.height / 2;
	await page.mouse.move(x, y);
	await page.mouse.down();
	await page.mouse.move(x + dx, y + dy, { steps: 8 });
	await page.waitForTimeout(150);
	return () => page.mouse.up();
}

const edges = {
	bottom: { dx: 0, dy: 1 },
	top: { dx: 0, dy: -1 },
	right: { dx: 1, dy: 0 },
	left: { dx: -1, dy: 0 }
};

for (const [side, { dx, dy }] of Object.entries(edges)) {
	test(`${side}: comes in from its edge, and a drag towards it closes`, async ({ page }) => {
		await page.goto(`/drawer?side=${side}`, { waitUntil: 'networkidle' });
		await button(page, 'open plain').click();
		// Still moving, so the enter transition ran.
		expect(await page.evaluate(() => document.getAnimations().length)).toBeGreaterThan(0);
		await settled(page);
		const before = await box(page);

		await (await dragHandle(page, dx * 100, dy * 100))();
		await settled(page);
		expect(await box(page)).toEqual(before);

		const letGo = await dragHandle(page, dx * 250, dy * 250);
		const held = await box(page);
		expect([held.x - before.x, held.y - before.y]).toEqual([dx * 250, dy * 250]);
		await letGo();
		await expect(drawer(page)).toHaveCount(0);
		await expect(page.locator('#log')).toHaveText('undefined');
		await expect(button(page, 'open plain')).toBeFocused();
	});
}

test('gives its result and leaves with its content', async ({ page }) => {
	await open(page, 'plain');
	await button(page, 'save').click();
	await expect(page.locator('#log')).toHaveText('saved');
	// Closed, but still on its way out.
	expect(await drawer(page).textContent()).toContain('a.txt');
	await expect(drawer(page)).toHaveCount(0);
});

test('a drag that closes goes on from where it was let go', async ({ page }) => {
	await open(page, 'plain');
	const letGo = await dragHandle(page, 0, 250);
	const { y } = await box(page);
	await page.evaluate(() => {
		const ys: number[] = [];
		Object.assign(window, { ys });
		const dialog = document.querySelector('dialog')!;
		const watch = () => {
			if (!dialog.isConnected) return;
			if (!dialog.open) ys.push(dialog.getBoundingClientRect().y);
			requestAnimationFrame(watch);
		};
		watch();
	});
	await letGo();
	await expect(drawer(page)).toHaveCount(0);
	const ys = await page.evaluate(() => (window as unknown as { ys: number[] }).ys);
	expect(ys.length).toBeGreaterThan(2);
	expect(Math.min(...ys)).toBeGreaterThanOrEqual(y - 1);
});

test('swipe="stay" pulls back, and its handle does not close it', async ({ page }) => {
	await open(page, 'plain', 'swipe=stay');
	const before = await box(page);
	const letGo = await dragHandle(page, 0, 300);
	expect((await box(page)).y - before.y).toBeLessThan(48);
	await letGo();
	await settled(page);
	expect(await box(page)).toEqual(before);
	await button(page, 'Close').click();
	await expect(drawer(page)).toHaveCount(1);
});

test('a click outside closes only if asked to', async ({ page }) => {
	await open(page, 'plain');
	await page.mouse.click(20, 20);
	await expect(drawer(page)).toHaveCount(0);
	await open(page, 'plain', 'outside=stay');
	await page.mouse.click(20, 20);
	await page.waitForTimeout(100);
	await expect(page.locator('dialog[open]')).toHaveCount(1);
});

test('selecting text past the edge neither drags nor closes', async ({ page }) => {
	await open(page, 'plain');
	const before = await box(page);
	const text = (await page.getByText('Some text').boundingBox())!;
	await page.mouse.move(text.x + 60, text.y + 5);
	await page.mouse.down();
	await page.mouse.move(text.x + 5, 20, { steps: 5 });
	expect(await box(page)).toEqual(before);
	await page.mouse.up();
	await page.waitForTimeout(100);
	await expect(page.locator('dialog[open]')).toHaveCount(1);
});

test('Escape and a click close the top drawer only', async ({ page }) => {
	for (const close of [() => page.keyboard.press('Escape'), () => page.mouse.click(20, 20)]) {
		await open(page, 'plain');
		await button(page, 'open nested').click();
		await settled(page);
		await expect(page.locator('dialog[data-covered]')).toContainText('a.txt');
		await close();
		await expect(drawer(page)).toHaveCount(1);
		await expect(page.locator('dialog[data-covered]')).toHaveCount(0);
		await expect(button(page, 'open nested')).toBeFocused();
	}
});

test('rests at the nearest snap point, and starts over next time', async ({ page }) => {
	await open(page, 'snapping');
	const { height } = screen(page);
	expect(await shown(page)).toBeCloseTo(200, 0);
	await (await dragHandle(page, 0, -200))();
	await settled(page);
	await expect(page.locator('#snap')).toHaveText('60%');
	expect(await shown(page)).toBeCloseTo(height * 0.6, 0);
	await (await dragHandle(page, 0, -200))();
	await settled(page);
	await expect(page.locator('#snap')).toHaveText('full');
	await page.keyboard.press('Escape');
	await expect(drawer(page)).toHaveCount(0);
	await expect(page.locator('#snap')).toHaveText('');
	await button(page, 'open snapping').click();
	await settled(page);
	expect(await shown(page)).toBeCloseTo(200, 0);
});

test('a fast flick goes further than the hand did', async ({ page }) => {
	await open(page, 'snapping');
	const handle = (await page.locator('[data-drawer-handle]').boundingBox())!;
	await page.mouse.move(handle.x, handle.y + 5);
	await page.mouse.down();
	await page.mouse.move(handle.x, handle.y - 60, { steps: 3 });
	await page.mouse.up();
	await expect(page.locator('#snap')).not.toHaveText('');
	await expect(page.locator('#snap')).not.toHaveText('200px');
});

test('works without dragging: the handle steps, and Tab shows what it reaches', async ({ page }) => {
	await open(page, 'snapping');
	const handle = button(page, 'Resize');
	for (const next of ['60%', 'full', '200px']) {
		await handle.click();
		await expect(page.locator('#snap')).toHaveText(next);
		// Or the next click can land where the handle was a moment ago.
		await settled(page);
	}
	await button(page, 'last').evaluate((last: HTMLElement) => {
		// Keyboard focus, however many stops are in between.
		last.focus({ preventScroll: true, focusVisible: true } as FocusOptions);
	});
	await expect(page.locator('#snap')).toHaveText('full');
	await settled(page);
	await expect(button(page, 'last')).toBeInViewport();
});

test.describe('touch', () => {
	test.skip(({ browserName }) => browserName !== 'chromium', 'moving a touch needs DevTools');
	test.use({ hasTouch: true });

	/** Moves a finger over real time, so that the browser can decide to scroll. */
	async function swipe(page: Page, on: string, dx: number, dy: number) {
		const session = await page.context().newCDPSession(page);
		const at = (await page.getByText(on, { exact: true }).boundingBox())!;
		const x = at.x + at.width / 2;
		const y = at.y + at.height / 2;
		const send = (type: 'touchStart' | 'touchMove' | 'touchEnd', i: number) =>
			session.send('Input.dispatchTouchEvent', {
				type,
				touchPoints: type === 'touchEnd' ? [] : [{ x: x + (dx * i) / 10, y: y + (dy * i) / 10 }]
			});
		await send('touchStart', 0);
		for (let i = 1; i <= 10; i++) await send('touchMove', i);
		await page.waitForTimeout(150);
		await send('touchEnd', 10);
	}
	const scrolled = (page: Page) => page.locator('.scroller').evaluate((node) => node.scrollTop);

	test('drags from anywhere, and leaves a sideways move alone', async ({ page }) => {
		await open(page, 'plain');
		// To the left, because to the right is the browser's own gesture for going back.
		await swipe(page, 'Some text to select or drag.', -250, 40);
		await page.waitForTimeout(100);
		await expect(page.locator('dialog[open]')).toHaveCount(1);
		await swipe(page, 'Some text to select or drag.', 0, 250);
		await expect(drawer(page)).toHaveCount(0);
	});

	test('grows first, then scrolls, then drags again from the top', async ({ page }) => {
		await open(page, 'snapping');
		await swipe(page, 'row 1', 0, -600);
		await expect(page.locator('#snap')).toHaveText('full');
		await settled(page);
		expect(await scrolled(page)).toBe(0);

		await swipe(page, 'row 5', 0, -120);
		await expect.poll(() => scrolled(page)).toBeGreaterThan(50);
		await expect(page.locator('#snap')).toHaveText('full');

		const before = await scrolled(page);
		await swipe(page, 'row 7', 0, 40);
		await expect.poll(() => scrolled(page)).toBeLessThan(before);
		await expect(page.locator('#snap')).toHaveText('full');

		await page.locator('.scroller').evaluate((node) => (node.scrollTop = 0));
		await swipe(page, 'row 1', 0, 300);
		await expect(page.locator('#snap')).not.toHaveText('full');
		expect(await scrolled(page)).toBe(0);
	});

	test('does not take a slider', async ({ page }) => {
		await open(page, 'plain', 'side=left');
		const before = await box(page);
		const slider = (await page.getByRole('slider').boundingBox())!;
		const session = await page.context().newCDPSession(page);
		const y = slider.y + slider.height / 2;
		const touchPoints = (x: number) => [{ x, y }];
		await session.send('Input.dispatchTouchEvent', {
			type: 'touchStart',
			touchPoints: touchPoints(slider.x + slider.width / 2)
		});
		await session.send('Input.dispatchTouchEvent', {
			type: 'touchMove',
			touchPoints: touchPoints(slider.x + 5)
		});
		expect(await box(page)).toEqual(before);
		await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
	});
});
