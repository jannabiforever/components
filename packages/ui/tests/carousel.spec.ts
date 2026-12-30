import { expect, test, type Page } from '@playwright/test';

const region = (page: Page, name: string) => page.getByRole('region', { name, exact: true });
const viewport = (page: Page, name: string) =>
	region(page, name).locator('[data-carousel-viewport]');
const next = (page: Page, name: string) =>
	region(page, name).getByRole('button', { name: 'Next slide' });
const previous = (page: Page, name: string) =>
	region(page, name).getByRole('button', { name: 'Previous slide' });

/** How many slide steps it is scrolled by, once it stops. */
async function expectAt(page: Page, name: string, steps: number) {
	const read = () =>
		viewport(page, name).evaluate((element) => {
			const [first, second] = [...element.children].map((slide) => slide.getBoundingClientRect());
			const vertical = element.dataset.orientation === 'vertical';
			const step = vertical ? second!.top - first!.top : Math.abs(second!.left - first!.left);
			const scrolled = vertical ? element.scrollTop : Math.abs(element.scrollLeft);
			return Math.round((scrolled / step) * 50) / 50;
		});
	await expect.poll(read).toBeCloseTo(steps, 1);
	await page.waitForTimeout(250);
	expect(await read()).toBeCloseTo(steps, 1);
}

async function drag(page: Page, name: string, by: number, { hold = 150 } = {}) {
	await viewport(page, name).scrollIntoViewIfNeeded();
	const box = (await viewport(page, name).boundingBox())!;
	const x = box.x + box.width / 2;
	const y = box.y + 20;
	await page.mouse.move(x, y);
	await page.mouse.down();
	await page.mouse.move(x + by, y, { steps: 8 });
	await page.waitForTimeout(hold);
	await page.mouse.up();
}

test.beforeEach(async ({ page }) => {
	await page.goto('/carousel', { waitUntil: 'networkidle' });
});

test('buttons move one slide, and stop at the ends without losing focus', async ({ page }) => {
	const basic = region(page, 'Basic');
	await expect(previous(page, 'Basic')).toHaveAttribute('aria-disabled', 'true');
	await next(page, 'Basic').click();
	await expectAt(page, 'Basic', 1);
	await expect(basic.getByRole('status')).toHaveText('Slide 2 of 5');
	await expect(page.getByLabel('Index')).toHaveValue('1');

	// Faster than the scrolling.
	for (let press = 0; press < 6; press++) await next(page, 'Basic').press('Enter');
	await expectAt(page, 'Basic', 4);
	await expect(next(page, 'Basic')).toHaveAttribute('aria-disabled', 'true');
	await expect(next(page, 'Basic')).toBeFocused();
	await previous(page, 'Basic').click();
	await expectAt(page, 'Basic', 3);
});

test('keys move from the viewport and the buttons, not from inside a slide', async ({ page }) => {
	await viewport(page, 'Basic').focus();
	await page.keyboard.press('ArrowRight');
	await page.keyboard.press('ArrowRight');
	await expectAt(page, 'Basic', 2);
	await page.keyboard.press('End');
	await expectAt(page, 'Basic', 4);
	await page.keyboard.press('Home');
	await expectAt(page, 'Basic', 0);
	await next(page, 'Basic').focus();
	await page.keyboard.press('ArrowRight');
	await expectAt(page, 'Basic', 1);

	const prevented = await page
		.getByRole('link', { name: 'Link 2' })
		.evaluate(
			(link) =>
				!link.dispatchEvent(
					new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true })
				)
		);
	expect(prevented).toBe(false);
	await expectAt(page, 'Basic', 1);
});

test('index can be set, and is kept in range', async ({ page }) => {
	const index = page.getByLabel('Index');
	await index.fill('3');
	await expectAt(page, 'Basic', 3);
	await index.fill('9');
	await expect(index).toHaveValue('4');
	await expectAt(page, 'Basic', 4);
});

test('scrolling by hand updates the index', async ({ page }) => {
	await viewport(page, 'Basic').evaluate((element) => element.scrollBy({ left: 300 }));
	await expect(page.getByLabel('Index')).toHaveValue('1');
	await expectAt(page, 'Basic', 1);
	// `fling: one`, so the browser does not go past the next slide.
	await viewport(page, 'Basic').evaluate((element) => element.scrollBy({ left: 900 }));
	await expectAt(page, 'Basic', 2);
});

test('focus in another slide brings it into view', async ({ page }) => {
	await page.getByRole('link', { name: 'Link 3' }).focus();
	await expectAt(page, 'Basic', 2);
	await expect(region(page, 'Basic').getByRole('status')).toHaveText('Slide 3 of 5');
});

test('stays on its slide when slides are added, removed or resized', async ({ page }) => {
	await page.getByLabel('Index').fill('2');
	await expectAt(page, 'Basic', 2);
	await page.getByRole('button', { name: 'Add before' }).click();
	await expectAt(page, 'Basic', 3);
	await expect(region(page, 'Basic').getByRole('status')).toHaveText('Slide 4 of 6');
	await page.setViewportSize({ width: 300, height: 700 });
	await expectAt(page, 'Basic', 3);
	for (let removed = 0; removed < 3; removed++)
		await page.getByRole('button', { name: 'Remove last' }).click();
	await expect(region(page, 'Basic').getByRole('status')).toHaveText('Slide 3 of 3');
	await expectAt(page, 'Basic', 2);
});

test('several in view have fewer stops than slides', async ({ page }) => {
	const status = region(page, 'Three in view').getByRole('status');
	await expect(status).toHaveText('1 / 3');
	await next(page, 'Three in view').click();
	await next(page, 'Three in view').click();
	await expectAt(page, 'Three in view', 2);
	await expect(status).toHaveText('3 / 3');
	await expect(next(page, 'Three in view')).toHaveAttribute('aria-disabled', 'true');
});

test('wraps, and an item can have its own size', async ({ page }) => {
	await previous(page, 'Centered').click();
	const last = viewport(page, 'Centered').getByText('6');
	await expect(last).toBeInViewport({ ratio: 1 });
	await next(page, 'Centered').click();
	await expect(viewport(page, 'Centered').getByText('1')).toBeInViewport({ ratio: 1 });
	const share = await viewport(page, 'Centered').evaluate(
		(element) => element.children[0]!.getBoundingClientRect().width / element.clientWidth
	);
	expect(share).toBeCloseTo(0.7);
});

test('vertical', async ({ page }) => {
	await next(page, 'Vertical').click();
	await expectAt(page, 'Vertical', 1);
	await viewport(page, 'Vertical').focus();
	await page.keyboard.press('ArrowDown');
	await expectAt(page, 'Vertical', 2);
});

test('right to left', async ({ page }) => {
	await next(page, 'Right to left').click();
	await expectAt(page, 'Right to left', 1);
	await viewport(page, 'Right to left').focus();
	await page.keyboard.press('ArrowLeft');
	await expectAt(page, 'Right to left', 2);
	await expect(region(page, 'Right to left').getByRole('status')).toHaveText('3 / 4');
	// Forward is to the right, against the text.
	await drag(page, 'Right to left', 200);
	await expectAt(page, 'Right to left', 3);
});

test('a mouse drag goes to the nearest stop, and is not a click', async ({ page }) => {
	await drag(page, 'Basic', -100);
	await expectAt(page, 'Basic', 0);
	await drag(page, 'Basic', -200);
	await expectAt(page, 'Basic', 1);
	// Snapping is back on.
	await expect(viewport(page, 'Basic')).toHaveCSS('scroll-snap-type', 'x mandatory');

	const link = page.getByRole('link', { name: 'Link 2' });
	const box = (await link.boundingBox())!;
	await page.mouse.move(box.x + 5, box.y + 5);
	await page.mouse.down();
	await page.mouse.move(box.x - 60, box.y + 5, { steps: 5 });
	await page.mouse.move(box.x + 5, box.y + 5, { steps: 5 });
	await page.waitForTimeout(150);
	await page.mouse.up();
	await expect(page.getByText('0 clicks')).toBeVisible();
	await expectAt(page, 'Basic', 1);
	await link.click();
	await expect(page.getByText('1 clicks')).toBeVisible();
});

test('a short flick moves one stop', async ({ page }) => {
	await drag(page, 'Basic', -60, { hold: 0 });
	await expectAt(page, 'Basic', 1);
});

test('autoplay waits while hovered, and plays to the end', async ({ page }) => {
	const output = page.locator('#autoplay output');
	await viewport(page, 'Autoplay').hover();
	const held = await output.textContent();
	await page.waitForTimeout(1500);
	// It may have been on the way when the mouse arrived.
	const after = await output.textContent();
	expect(Number(after!.trim()) - Number(held!.trim())).toBeLessThanOrEqual(1);
	await page.mouse.move(0, 0);
	await expect(output).toHaveText('3 reached-end', { timeout: 10_000 });
	await expect(page.getByRole('button', { name: 'Play', exact: true })).toBeVisible();
});

test('the play button turns autoplay off and on, also with the keyboard', async ({ page }) => {
	const output = page.locator('#autoplay output');
	await page.getByRole('button', { name: 'Pause' }).press('Enter');
	await expect(output).toContainText('toggled');
	const before = await output.textContent();
	await page.waitForTimeout(1200);
	await expect(output).toHaveText(before!);
	await page.getByRole('button', { name: 'Play', exact: true }).press('Enter');
	await expect(output).not.toHaveText(before!);
});

test('moving it turns autoplay off', async ({ page }) => {
	await next(page, 'Autoplay').click();
	await expect(page.locator('#autoplay output')).toContainText('person-moved');
	await expect(page.getByRole('button', { name: 'Play', exact: true })).toBeVisible();
});

test('reduced motion: no autoplay, and it jumps', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.reload({ waitUntil: 'networkidle' });
	await expect(page.locator('#autoplay output')).toHaveText('1 reduced-motion');
	await next(page, 'Basic').press('Enter');
	const scrolled = await viewport(page, 'Basic').evaluate((element) => element.scrollLeft);
	expect(scrolled).toBeGreaterThan(300);
	await expectAt(page, 'Basic', 1);
});

test('names and roles', async ({ page }) => {
	const basic = region(page, 'Basic');
	await expect(basic).toHaveAttribute('aria-roledescription', 'carousel');
	await expect(basic.getByRole('group', { name: 'Slide 1' })).toHaveAttribute(
		'aria-roledescription',
		'slide'
	);
	await expect(basic.getByRole('status')).toHaveAttribute('aria-live', 'polite');
});

test('the buttons are centered on the slides', async ({ page }) => {
	const middle = async (box: Promise<{ y: number; height: number } | null>) => {
		const { y, height } = (await box)!;
		return y + height / 2;
	};
	const slides = await middle(viewport(page, 'Basic').boundingBox());
	expect(Math.abs((await middle(next(page, 'Basic').boundingBox())) - slides)).toBeLessThan(1);
});

test('a page that is busy for a while does not look like a person scrolling', async ({ page }) => {
	const output = page.locator('#autoplay output');
	await expect(output).toHaveText('1');
	await page.evaluate(() => {
		const until = performance.now() + 900;
		while (performance.now() < until);
	});
	await expect(output).toHaveText('3 reached-end', { timeout: 10_000 });
});
