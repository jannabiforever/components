import { expect, test, type Page } from '@playwright/test';
import { focusCases } from './focus-visible.js';

const button = (page: Page, name = 'Button') => page.getByRole('button', { name, exact: true });
const toggle = (page: Page, name: string) =>
	page.getByLabel(name).evaluate((input: HTMLInputElement) => input.click());

/** Waits first, so that a late or repeated action would be caught. */
async function expectLog(page: Page, lines: string[]) {
	await page.waitForTimeout(50);
	await expect(page.getByRole('listitem')).toHaveText(lines);
}

/** Sends pointer events that Playwright cannot make: a pen, or a browser's own mistakes. */
const dispatch = (page: Page, name: string, type: string, pointerType: string) =>
	button(page, name).evaluate(
		(element, [type, pointerType]) =>
			element.dispatchEvent(
				new PointerEvent(type, {
					pointerType,
					bubbles: !/enter|leave/.test(type),
					composed: true
				})
			),
		[type, pointerType] as const
	);

test.beforeEach(async ({ page }) => {
	await page.goto('/hover-focus', { waitUntil: 'networkidle' });
});

test.describe('hover', () => {
	const once = ['hoverstart mouse', 'hoverend mouse'];

	test('starts and ends once', async ({ page }) => {
		await button(page).hover();
		await button(page).hover({ position: { x: 5, y: 5 } });
		await expectLog(page, ['hoverstart mouse']);
		await page.mouse.move(600, 500);
		await expectLog(page, once);
	});

	test('includes children', async ({ page }) => {
		await page.getByRole('group', { name: 'Card' }).hover({ position: { x: 5, y: 5 } });
		await button(page, 'Inside').hover();
		await expectLog(page, ['card hoverstart mouse']);
	});

	test('continues while pressed, and ends when dragged off', async ({ page }) => {
		await button(page, 'All three').hover();
		await page.mouse.down();
		await page.mouse.move(600, 500);
		await page.mouse.up();
		await expectLog(page, [
			'hoverstart mouse',
			'pressstart',
			'focusstart',
			'hoverend mouse'
		]);
	});

	test('works on a natively disabled button', async ({ page }) => {
		await button(page, 'Disabled button').hover();
		await page.mouse.move(600, 500);
		await expectLog(page, ['native hoverstart mouse', 'native hoverend mouse']);
	});

	test('disabling ends it, and enabling waits for the pointer to move', async ({ page }) => {
		await button(page).hover();
		await toggle(page, 'Disabled');
		await expectLog(page, once);
		await toggle(page, 'Disabled');
		await expectLog(page, once);
		await button(page).hover({ position: { x: 5, y: 5 } });
		await expectLog(page, [...once, 'hoverstart mouse']);
	});

	test('removing the element ends it', async ({ page }) => {
		await button(page).hover();
		await toggle(page, 'Show button');
		await page.waitForTimeout(50);
		// The next button slides under the pointer, so it may start a hover of its own.
		await expect(page.getByRole('listitem').filter({ hasNotText: 'native' })).toHaveText(once);
	});

	test('a new handler does not end it', async ({ page }) => {
		await button(page).hover();
		await toggle(page, 'Log twice');
		await expectLog(page, ['hoverstart mouse']);
	});

	test('ends by the next move when the element moves, hides or is covered', async ({ page }) => {
		const ways: ((element: HTMLElement) => void)[] = [
			(element) => (element.style.translate = '0 300px'),
			(element) => (element.style.visibility = 'hidden'),
			(element) => {
				const cover = document.createElement('div');
				cover.style = 'position: fixed; inset: 0';
				document.body.append(cover);
				element.addEventListener('pointerleave', () => cover.remove());
			}
		];
		for (const way of ways) {
			await button(page, 'Clear').click();
			const box = (await button(page).boundingBox())!;
			await page.mouse.move(box.x + 10, box.y + 10);
			await expectLog(page, ['hoverstart mouse']);
			await button(page).evaluate(way);
			await page.mouse.move(box.x + 12, box.y + 10);
			// The cover removes itself, which can start a new hover.
			await expect(page.getByRole('listitem').nth(1)).toHaveText('hoverend mouse');
			await page.mouse.move(600, 500);
			// Not by role, which would not find it while hidden.
			await page
				.getByText('Button', { exact: true })
				.evaluate((element) => element.removeAttribute('style'));
		}
	});

	test('a modal dialog over the element ends it', async ({ page }) => {
		await button(page).hover();
		await page.locator('dialog').evaluate((dialog: HTMLDialogElement) => dialog.showModal());
		await page.mouse.move(600, 500);
		await expect(page.getByRole('listitem', { includeHidden: true }).last()).toHaveText(
			'hoverend mouse'
		);
	});

	test('a pen hovers', async ({ page }) => {
		await dispatch(page, 'Button', 'pointerenter', 'pen');
		await dispatch(page, 'Button', 'pointerleave', 'pen');
		await expectLog(page, ['hoverstart pen', 'hoverend pen']);
	});

	test('ends without a pointerleave once the pointer is elsewhere', async ({ page }) => {
		await dispatch(page, 'Button', 'pointerenter', 'mouse');
		await dispatch(page, 'Button', 'pointerover', 'mouse');
		await expectLog(page, ['hoverstart mouse']);
		await dispatch(page, 'Clear', 'pointerover', 'mouse');
		await dispatch(page, 'Button', 'pointerleave', 'mouse');
		await expectLog(page, once);
	});

	test('a touch that iOS repeats as a mouse is not a hover, but a later mouse is', async ({ page }) => {
		await dispatch(page, 'Button', 'pointerup', 'touch');
		await dispatch(page, 'Button', 'pointerenter', 'mouse');
		await dispatch(page, 'Button', 'pointermove', 'mouse');
		await expectLog(page, []);
		await page.waitForTimeout(500);
		await dispatch(page, 'Button', 'pointermove', 'mouse');
		await expectLog(page, ['hoverstart mouse']);
	});
});

test.describe('touch', () => {
	test.use({ hasTouch: true });

	test('presses and focuses, but does not hover', async ({ page }) => {
		await button(page, 'All three').tap();
		await page.waitForTimeout(400);
		await expectLog(page, ['pressstart', 'focusstart', 'press']);
	});
});

test.describe('focus', () => {
	const shown = ['focusstart', 'focusvisiblestart'];
	const hidden = ['focusvisibleend', 'focusend'];

	test('starts and ends once, with visibility inside it', async ({ page }) => {
		await page.keyboard.press('Tab');
		await expectLog(page, shown);
		await page.getByLabel('Disabled', { exact: true }).focus();
		await expectLog(page, [...shown, ...hidden]);
	});

	test('removing the element ends it once', async ({ page }) => {
		await page.keyboard.press('Tab');
		await toggle(page, 'Show button');
		await expectLog(page, [...shown, ...hidden]);
	});

	test('autofocus is not missed', async ({ page }) => {
		await toggle(page, 'Show autofocused');
		await expectLog(page, ['auto focusstart', 'auto focusvisiblestart']);
	});

	test('focus from before attaching is not missed', async ({ page }) => {
		// Stops the scripts, so that the button is focused before the page hydrates.
		let resume = () => {};
		const held = new Promise<void>((resolve) => (resume = resolve));
		await page.route(/\.(js|ts|svelte)(\?|$)/, async (route) => {
			await held;
			await route.continue();
		});
		await page.goto('/hover-focus', { waitUntil: 'commit' });
		await button(page).focus();
		resume();
		await expectLog(page, shown);
	});

	test('losing the window can be told from losing focus', async ({ page }) => {
		// The code reads this in `blur`. Playwright cannot take the window's focus away, so the event
		// is sent by hand for that half.
		const read = await button(page).evaluate((element) => {
			const kept: boolean[] = [];
			element.addEventListener('blur', () => kept.push(element.matches(':focus')));
			element.focus();
			element.dispatchEvent(new FocusEvent('blur'));
			element.blur();
			return kept;
		});
		expect(read).toEqual([true, false]);
	});

	for (const { when, prefix, shown, run } of focusCases) {
		test(`shown or not: ${when}`, async ({ page, browserName }) => {
			await run(page);
			await page.waitForTimeout(50);
			const items = page.getByRole('listitem', { includeHidden: true });
			const lines = await items.filter({ hasText: 'focus' }).allTextContents();
			expect(lines.at(-1)).toBe(prefix + (shown[browserName] ? 'focusvisiblestart' : 'focusstart'));
			// It must also agree with the browser's own `:focus-visible`.
			await expect(page.locator(':focus-visible')).toHaveCount(shown[browserName] ? 1 : 0);
		});
	}
});
