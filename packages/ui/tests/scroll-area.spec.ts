import { expect, test, type Locator, type Page } from '@playwright/test';
import {
	holdPoint,
	progressAt,
	thumbAt
} from '../../headless-ui/src/lib/scroll-area/geometry.js';

const area = (page: Page, name: string) => page.getByRole('region', { name, exact: true });
/** The bars and thumbs of an area, but not those of one nested inside it. */
const bar = (viewport: Locator, axis: 'vertical' | 'horizontal') =>
	viewport.locator(`xpath=../*[@data-axis="${axis}"]`);
const thumb = (viewport: Locator, axis: 'vertical' | 'horizontal') =>
	bar(viewport, axis).locator('> *');

const position = (viewport: Locator) =>
	viewport.evaluate((element) => ({
		left: element.scrollLeft,
		top: element.scrollTop,
		maxLeft: element.scrollWidth - element.clientWidth,
		maxTop: element.scrollHeight - element.clientHeight
	}));

async function leftToScroll(viewport: Locator, axis: 'vertical' | 'horizontal' = 'vertical') {
	const { left, top, maxLeft, maxTop } = await position(viewport);
	return axis === 'vertical' ? maxTop - top : maxLeft - left;
}

/** Native bars instead of drawn ones. */
async function expectNative(viewport: Locator, browserName: string) {
	await expect(bar(viewport, 'vertical')).toHaveCSS('display', 'none');
	// Playwright hides every native bar in Firefox, so there it proves nothing.
	if (browserName !== 'firefox') await expect(viewport).toHaveCSS('scrollbar-width', 'auto');
}

async function box(locator: Locator) {
	const found = await locator.boundingBox();
	if (!found) throw new Error('not on screen');
	return { ...found, midX: found.x + found.width / 2, midY: found.y + found.height / 2 };
}

/** Opens the demo and waits until the bars are drawn. */
async function open(page: Page) {
	await page.goto('/scroll-area');
	await expect(thumb(area(page, 'Tags'), 'vertical')).toBeVisible();
}

test.describe('geometry', () => {
	test('a thumb is as long as the share in view', () => {
		expect(thumbAt({ viewport: 100, content: 400, scroll: 0 })).toEqual({ length: 0.25, progress: 0 });
		expect(thumbAt({ viewport: 100, content: 400, scroll: 150 })?.progress).toBe(0.5);
	});
	test('there is none if the content fits, give or take a rounded pixel', () => {
		expect(thumbAt({ viewport: 100, content: 101, scroll: 0 })).toBeUndefined();
		expect(thumbAt({ viewport: 0, content: 0, scroll: 0 })).toBeUndefined();
	});
	test('scrolling past an end keeps the thumb inside', () => {
		expect(thumbAt({ viewport: 100, content: 400, scroll: -40 })?.progress).toBe(0);
		expect(thumbAt({ viewport: 100, content: 400, scroll: 340 })?.progress).toBe(1);
	});
	test('the held point stays under the pointer', () => {
		const grab = { pointer: 30, track: 100, thumb: { start: 25, length: 20 } };
		const hold = holdPoint(grab);
		expect(hold).toBe(5);
		expect(progressAt({ ...grab, pointer: 45 }, hold)).toBe(0.5);
		expect(progressAt({ ...grab, pointer: 500 }, hold)).toBe(1);
		expect(progressAt({ ...grab, pointer: -500 }, hold)).toBe(0);
	});
	test('a press beside the thumb holds its middle', () => {
		expect(holdPoint({ pointer: 80, thumb: { start: 0, length: 20 } })).toBe(10);
	});
	test('a thumb that fills the track cannot move', () => {
		expect(progressAt({ pointer: 5, track: 20, thumb: { start: 0, length: 20 } }, 0)).toBe(0);
	});
});

test.describe('mouse', () => {
	test.beforeEach(({ page }) => open(page));

	test('dragging the thumb scrolls, also with the pointer off the bar', async ({ page }) => {
		const tags = area(page, 'Tags');
		const track = await box(bar(tags, 'vertical'));
		const start = await box(thumb(tags, 'vertical'));

		await page.mouse.move(start.midX, start.midY);
		await page.mouse.down();
		expect((await position(tags)).top).toBe(0);
		// Half of the way that the thumb can go.
		await page.mouse.move(start.midX - 100, start.midY + (track.height - start.height) / 2);
		await expect
			.poll(async () => Math.abs((await position(tags)).top / (await position(tags)).maxTop - 0.5))
			.toBeLessThan(0.02);
		await expect(bar(tags, 'vertical')).toHaveAttribute('data-dragging', 'true');

		await page.mouse.move(start.midX, track.y + track.height + 40);
		await expect.poll(() => leftToScroll(tags)).toBeLessThanOrEqual(1);
		const end = await position(tags);

		await page.mouse.up();
		await expect(bar(tags, 'vertical')).toHaveAttribute('data-dragging', 'false');
		await page.mouse.move(start.midX, start.midY);
		expect((await position(tags)).top).toBe(end.top);
	});

	test('a press on the track brings the thumb there, and can go on as a drag', async ({ page }) => {
		const tags = area(page, 'Tags');
		const track = await box(bar(tags, 'vertical'));
		await page.mouse.move(track.midX, track.midY);
		await page.mouse.down();
		await expect
			.poll(async () => Math.abs((await box(thumb(tags, 'vertical'))).midY - track.midY))
			.toBeLessThan(2);
		await page.mouse.move(track.midX, track.midY + 50);
		await expect
			.poll(async () => Math.abs((await box(thumb(tags, 'vertical'))).midY - track.midY - 50))
			.toBeLessThan(2);
		await page.mouse.up();
	});

	test('a press on a bar takes no focus and selects no text', async ({ page }) => {
		const button = page.getByRole('button', { name: 'Change content' });
		await button.focus();
		const start = await box(thumb(area(page, 'Changing'), 'vertical'));
		await page.mouse.move(start.midX, start.midY);
		await page.mouse.down();
		await page.mouse.move(start.midX - 80, start.midY + 40);
		await page.mouse.up();
		await expect(button).toBeFocused();
		expect(await page.evaluate(() => String(getSelection()))).toBe('');
	});

	test('the other mouse buttons do not drag', async ({ page }) => {
		const tags = area(page, 'Tags');
		const track = await box(bar(tags, 'vertical'));
		await page.mouse.move(track.midX, track.midY);
		await page.mouse.down({ button: 'middle' });
		await page.mouse.up({ button: 'middle' });
		expect((await position(tags)).top).toBe(0);
	});

	test('the wheel works over a bar', async ({ page }) => {
		const tags = area(page, 'Tags');
		const track = await box(bar(tags, 'vertical'));
		await page.mouse.move(track.midX, track.midY);
		await page.mouse.wheel(0, 120);
		await expect.poll(async () => (await position(tags)).top).toBeGreaterThan(0);
		expect(await page.evaluate(() => scrollY)).toBe(0);
	});

	test('dragging sideways', async ({ page }) => {
		const pictures = area(page, 'Pictures');
		await expect(bar(pictures, 'vertical')).toHaveCount(0);
		const start = await box(thumb(pictures, 'horizontal'));
		await page.mouse.move(start.midX, start.midY);
		await page.mouse.down();
		await page.mouse.move(start.midX + 400, start.midY + 60);
		await page.mouse.up();
		await expect.poll(() => leftToScroll(pictures, 'horizontal')).toBeLessThanOrEqual(1);
	});

	test('from right to left it starts at the right', async ({ page }) => {
		const rtl = area(page, 'Right to left');
		await rtl.scrollIntoViewIfNeeded();
		const track = await box(bar(rtl, 'horizontal'));
		const start = await box(thumb(rtl, 'horizontal'));
		expect(Math.abs(start.x + start.width - (track.x + track.width))).toBeLessThan(1);
		// The vertical bar is on the left.
		expect((await box(bar(rtl, 'vertical'))).x).toBeLessThan((await box(rtl)).midX);

		await page.mouse.move(start.midX, start.midY);
		await page.mouse.down();
		await page.mouse.move(start.midX - (track.width - start.width) / 2, start.midY);
		await page.mouse.up();
		await expect
			.poll(async () => {
				const { left, maxLeft } = await position(rtl);
				return Math.abs(-left / maxLeft - 0.5);
			})
			.toBeLessThan(0.02);
		await expect
			.poll(async () => Math.abs((await box(thumb(rtl, 'horizontal'))).midX - track.midX))
			.toBeLessThan(2);
	});

	test('dragging inside a nested area leaves the outer one alone', async ({ page }) => {
		const outer = area(page, 'Outer');
		const inner = area(page, 'Inner');
		await inner.scrollIntoViewIfNeeded();
		await expect(bar(outer, 'vertical')).toHaveCount(1);
		const start = await box(thumb(inner, 'vertical'));
		const before = (await position(outer)).top;
		await page.mouse.move(start.midX, start.midY);
		await page.mouse.down();
		await page.mouse.move(start.midX, start.midY + 40);
		await expect.poll(async () => (await position(inner)).top).toBeGreaterThan(0);
		await expect(bar(outer, 'vertical')).toHaveAttribute('data-dragging', 'false');
		await page.mouse.up();
		expect((await position(outer)).top).toBe(before);
	});

	test('at the end of a nested area, the wheel on its bar moves the outer one', async ({ page }) => {
		const outer = area(page, 'Outer');
		const inner = area(page, 'Inner');
		await inner.scrollIntoViewIfNeeded();
		await inner.evaluate((element) => element.scrollTo(0, element.scrollHeight));
		const before = (await position(outer)).top;
		const track = await box(bar(inner, 'vertical'));
		await page.mouse.move(track.midX, track.midY);
		await page.mouse.wheel(0, 60);
		await expect.poll(async () => (await position(outer)).top).toBeGreaterThan(before);
	});
});

test.describe('bars', () => {
	test.beforeEach(({ page }) => open(page));

	const shown = (page: Page, name: string) => bar(area(page, name), 'vertical');

	test('auto and always show at rest, hover and scroll do not', async ({ page }) => {
		await expect(shown(page, 'Bars: auto')).toBeVisible();
		await expect(shown(page, 'Bars: always')).toBeVisible();
		await expect(shown(page, 'Bars: hover')).toBeHidden();
		await expect(shown(page, 'Bars: scroll')).toBeHidden();
	});

	test('always shows a bar without a thumb if the content fits', async ({ page }) => {
		const fits = area(page, 'Always, fits');
		await expect(bar(fits, 'vertical')).toBeVisible();
		await expect(bar(fits, 'horizontal')).toBeVisible();
		await expect(thumb(fits, 'vertical')).toBeHidden();
		// The bars are beside the content, not over it.
		const viewport = await box(fits);
		expect(viewport.x + viewport.width).toBeLessThanOrEqual((await box(bar(fits, 'vertical'))).x);
	});

	test('hover follows the pointer, and a scroll by key', async ({ page }) => {
		const hover = area(page, 'Bars: hover');
		await hover.hover();
		await expect(shown(page, 'Bars: hover')).toBeVisible();
		await page.mouse.move(0, 0);
		await expect(shown(page, 'Bars: hover')).toBeHidden();
		await hover.focus();
		await page.keyboard.press('PageDown');
		await expect(shown(page, 'Bars: hover')).toBeVisible();
		await expect(shown(page, 'Bars: hover')).toBeHidden();
	});

	test('scroll shows only while scrolling, and stays under the pointer', async ({ page }) => {
		const scroll = area(page, 'Bars: scroll');
		await scroll.hover();
		await expect(shown(page, 'Bars: scroll')).toBeHidden();
		await page.mouse.wheel(0, 40);
		await expect(shown(page, 'Bars: scroll')).toBeVisible();
		await expect(shown(page, 'Bars: scroll')).toBeHidden();

		const { x, y, width, midY } = await box(scroll);
		await page.mouse.wheel(0, 40);
		await expect(shown(page, 'Bars: scroll')).toBeVisible();
		await page.mouse.move(x + width - 5, midY);
		await page.waitForTimeout(1200);
		await expect(shown(page, 'Bars: scroll')).toBeVisible();
		// Holding still while dragging, with the pointer elsewhere.
		await page.mouse.down();
		await page.mouse.move(x, y);
		await page.waitForTimeout(1200);
		await expect(shown(page, 'Bars: scroll')).toBeVisible();
		await page.mouse.up();
		await expect(shown(page, 'Bars: scroll')).toBeHidden();
	});

	test('two bars leave the corner free', async ({ page }) => {
		const both = area(page, 'Multiplication table');
		const vertical = await box(bar(both, 'vertical'));
		const horizontal = await box(bar(both, 'horizontal'));
		expect(vertical.y + vertical.height).toBeLessThanOrEqual(horizontal.y + 0.5);
		expect(horizontal.x + horizontal.width).toBeLessThanOrEqual(vertical.x + 0.5);
	});

	test('native bars are hidden and take no space', async ({ page }) => {
		const sizes = await area(page, 'Multiplication table').evaluate((element) => ({
			bar: getComputedStyle(element).scrollbarWidth,
			width: (element as HTMLElement).offsetWidth - element.clientWidth,
			height: (element as HTMLElement).offsetHeight - element.clientHeight
		}));
		expect(sizes).toEqual({ bar: 'none', width: 0, height: 0 });
	});

	test('the thumb has enough contrast', async ({ page }) => {
		for (const theme of ['light', 'dark']) {
			const ratio = await page.evaluate(async (theme) => {
				document.documentElement.dataset.theme = theme;
				await Promise.all(document.getAnimations().map((animation) => animation.finished));
				const context = document.createElement('canvas').getContext('2d')!;
				const thumb = document.querySelector('[data-axis] > *')!;
				const luminance = (...colors: string[]) => {
					for (const color of colors) {
						context.fillStyle = color;
						context.fillRect(0, 0, 1, 1);
					}
					const [r, g, b] = [...context.getImageData(0, 0, 1, 1).data].map((value) => {
						const share = value / 255;
						return share <= 0.04045 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4;
					}) as [number, number, number];
					return 0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05;
				};
				const page = getComputedStyle(document.body).backgroundColor;
				const a = luminance(page);
				const b = luminance(page, getComputedStyle(thumb).backgroundColor);
				return Math.max(a, b) / Math.min(a, b);
			}, theme);
			expect(ratio, theme).toBeGreaterThanOrEqual(3);
		}
	});
});

test.describe('size and focus', () => {
	test.beforeEach(({ page }) => open(page));

	test('the thumb follows the content and the box', async ({ page }) => {
		const changing = area(page, 'Changing');
		const before = (await box(thumb(changing, 'vertical'))).height;

		await page.getByRole('button', { name: 'Change content' }).click();
		await expect(bar(changing, 'vertical')).toBeHidden();
		await expect(changing).toHaveAttribute('tabindex', '-1');
		await page.getByRole('button', { name: 'Change content' }).click();
		await expect(bar(changing, 'vertical')).toBeVisible();
		await expect(changing).toHaveAttribute('tabindex', '0');
		expect((await box(thumb(changing, 'vertical'))).height).toBeCloseTo(before, 0);

		await page.getByRole('button', { name: 'Change height' }).click();
		await expect(bar(changing, 'vertical')).toBeHidden();
	});

	test('focus stays when the content no longer scrolls', async ({ page }) => {
		const changing = area(page, 'Changing');
		await changing.focus();
		await page
			.getByRole('button', { name: 'Change content' })
			.evaluate((button: HTMLButtonElement) => button.click());
		await expect(changing).toHaveAttribute('tabindex', '-1');
		await expect(changing).toBeFocused();
	});

	test('a max-height is enough to scroll', async ({ page }) => {
		const max = area(page, 'Max height');
		expect((await box(max)).height).toBeLessThanOrEqual(160);
		expect((await position(max)).maxTop).toBeGreaterThan(0);
		await expect(thumb(max, 'vertical')).toBeVisible();
	});

	test('a short thumb is still 24px long', async ({ page }) => {
		const tags = area(page, 'Tags');
		await tags.locator('ul').evaluate((list) => (list.style.height = '100000px'));
		await expect.poll(async () => (await box(thumb(tags, 'vertical'))).height).toBe(24);
		await tags.evaluate((element) => element.scrollTo(0, element.scrollHeight));
		await expect
			.poll(async () => {
				const track = await box(bar(tags, 'vertical'));
				const end = await box(thumb(tags, 'vertical'));
				return Math.abs(end.y + end.height - track.y - track.height);
			})
			.toBeLessThan(1);
	});

	test('the keyboard reaches and scrolls it', async ({ page, browserName }) => {
		// Safari on a Mac reaches everything with Option+Tab.
		const tab = browserName === 'webkit' ? 'Alt+Tab' : 'Tab';
		const tags = area(page, 'Tags');
		await page.getByRole('combobox').focus();
		await page.keyboard.press(tab);
		await expect(tags).toBeFocused();
		await expect(tags).toHaveCSS('outline-style', 'solid');
		await page.keyboard.press('End');
		await expect.poll(() => leftToScroll(tags)).toBeLessThanOrEqual(1);
		await page.keyboard.press(tab);
		await expect(area(page, 'Pictures')).toBeFocused();
	});

	test('onscroll reaches the element that scrolls', async ({ page }) => {
		await area(page, 'Multiplication table').evaluate((element) => element.scrollTo(0, 50));
		await expect(page.getByRole('status')).toHaveText('50');
	});
});

test('forced colours keep the native bars', async ({ page, browserName }) => {
	await page.emulateMedia({ forcedColors: 'active' });
	await page.goto('/scroll-area');
	await expectNative(area(page, 'Tags'), browserName);
});

test('reduced motion shows and hides the bars at once', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await open(page);
	await expect(bar(area(page, 'Tags'), 'vertical')).toHaveCSS('transition-duration', /^0s(, 0s)*$/);
});

test.describe('without scripts', () => {
	test.use({ javaScriptEnabled: false });
	test('it is a named tab stop with native bars', async ({ page, browserName }) => {
		await page.goto('/scroll-area');
		await expect(area(page, 'Tags')).toHaveAttribute('tabindex', '0');
		await expectNative(area(page, 'Tags'), browserName);
	});
});

test.describe('touch', () => {
	test.skip(({ browserName }) => browserName === 'firefox', 'Playwright has no mobile Firefox');
	test.use({ isMobile: true, hasTouch: true });
	test('touch screens keep the native bars', async ({ page, browserName }) => {
		await page.goto('/scroll-area');
		await expectNative(area(page, 'Tags'), browserName);
	});
});
