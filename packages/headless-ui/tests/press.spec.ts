import { expect, test, type Locator, type Page } from '@playwright/test';

const completed = (input: string) => [
	`pressstart ${input}`,
	`pressend ${input} completed`,
	`press ${input}`
];
const abandoned = (input: string) => [`pressstart ${input}`, `pressend ${input} abandoned`];

const button = (page: Page) => page.getByRole('button', { name: 'Button', exact: true });
const custom = (page: Page) => page.getByRole('button', { name: 'Custom button' });
const link = (page: Page) => page.getByRole('link', { name: 'Link' });
const toggle = (page: Page, name: string) =>
	page.getByLabel(name).evaluate((input: HTMLInputElement) => input.click());

/** Waits first, so that a late or repeated action would be caught. */
async function expectLog(page: Page, lines: string[]) {
	await page.waitForTimeout(50);
	await expect(page.getByRole('listitem')).toHaveText(lines);
}

async function center(target: Locator) {
	const box = await target.boundingBox();
	if (!box) throw new Error('not visible');
	return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

/** Moving, cancelling and multi-finger touches need the DevTools protocol, which only Chromium has. */
async function devtools(page: Page) {
	const browser = page.context().browser()?.browserType().name();
	test.skip(browser !== 'chromium', 'Playwright can only tap here');
	return page.context().newCDPSession(page);
}

async function touch(page: Page) {
	const session = await devtools(page);
	return (type: 'touchStart' | 'touchMove' | 'touchEnd' | 'touchCancel', at?: { x: number; y: number }) =>
		session.send('Input.dispatchTouchEvent', { type, touchPoints: at ? [at] : [] });
}

test.beforeEach(async ({ page }) => {
	await page.goto('/', { waitUntil: 'networkidle' });
});

test.describe('mouse', () => {
	test('press', async ({ page }) => {
		await button(page).click();
		await expectLog(page, completed('mouse'));
		await expect(page.locator('output')).toHaveText('1');
	});

	test('release outside', async ({ page }) => {
		await button(page).hover();
		await page.mouse.down();
		await page.mouse.move(600, 500);
		await page.mouse.up();
		await expectLog(page, abandoned('mouse'));
	});

	test('leave and come back', async ({ page }) => {
		await button(page).hover();
		await page.mouse.down();
		await page.mouse.move(600, 500);
		await button(page).hover();
		await page.mouse.up();
		await expectLog(page, completed('mouse'));
	});

	test('ignores the other button, and a release that started outside', async ({ page }) => {
		await button(page).click({ button: 'right' });
		await page.mouse.move(600, 500);
		await page.mouse.down();
		await button(page).hover();
		await page.mouse.up();
		await expectLog(page, []);
	});
});

test.describe('touch', () => {
	test.use({ hasTouch: true });

	test('tap counts once', async ({ page }) => {
		await button(page).tap();
		await page.waitForTimeout(400);
		await expectLog(page, completed('touch'));
		await expect(page.locator('output')).toHaveText('1');
	});

	test('a tap that removes the element does not click what is under it', async ({ page }) => {
		await page.getByRole('button', { name: 'Close' }).tap();
		await page.waitForTimeout(400);
		await expect(page.getByRole('button', { name: 'Close' })).toBeHidden();
		await expectLog(page, []);
		await expect(page.getByTestId('under')).toHaveText('0');
	});

	test('cancelled by the browser', async ({ page }) => {
		const send = await touch(page);
		await send('touchStart', await center(button(page)));
		await send('touchCancel');
		await expectLog(page, abandoned('touch'));
	});

	test('a second finger does not end the press', async ({ page }) => {
		const at = await center(button(page));
		const session = await devtools(page);
		const send = (type: 'touchStart' | 'touchMove' | 'touchEnd', touchPoints: object[]) =>
			session.send('Input.dispatchTouchEvent', { type, touchPoints } as never);
		await send('touchStart', [{ ...at, id: 1 }]);
		await send('touchStart', [
			{ ...at, id: 1 },
			{ x: 600, y: 500, id: 2 }
		]);
		// Leaving a finger out of the list lifts it.
		await send('touchMove', [{ ...at, id: 1 }]);
		await expectLog(page, ['pressstart touch']);
		await send('touchEnd', []);
		await expectLog(page, completed('touch'));
	});

	test('leave and come back counts once', async ({ page }) => {
		const send = await touch(page);
		const at = await center(custom(page));
		await custom(page).evaluate((element) => (element.style.touchAction = 'none'));
		await send('touchStart', at);
		await send('touchMove', { x: 600, y: 500 });
		await expect(page.getByTestId('changes')).toHaveText('true false');
		await send('touchMove', at);
		await send('touchEnd');
		await page.waitForTimeout(500);
		await expectLog(page, completed('touch'));
	});

	test('a long hold counts once', async ({ page }) => {
		// Stands in for iOS, which sends no contextmenu event here and no click.
		await button(page).evaluate(() =>
			window.addEventListener('contextmenu', (event) => event.stopImmediatePropagation(), true)
		);
		const send = await touch(page);
		await send('touchStart', await center(button(page)));
		await page.waitForTimeout(1200);
		await send('touchEnd');
		await page.waitForTimeout(500);
		await expectLog(page, completed('touch'));
	});
});

test.describe('keyboard', () => {
	for (const key of ['Enter', 'Space']) {
		test(`${key} on a native button`, async ({ page }) => {
			await button(page).press(key);
			await expectLog(page, completed('keyboard'));
			await expect(page.locator('output')).toHaveText('1');
		});

		test(`${key} on a custom button`, async ({ page }) => {
			await custom(page).press(key);
			await expectLog(page, completed('keyboard'));
		});
	}

	test('holding a key is one press', async ({ page }) => {
		await button(page).focus();
		for (let i = 0; i < 4; i++) await page.keyboard.down('Enter');
		await page.keyboard.up('Enter');
		await expectLog(page, completed('keyboard'));
		await expect(page.locator('output')).toHaveText('1');
	});

	test('Enter presses on the way down, and Space on the way up', async ({ page }) => {
		for (const target of [button(page), custom(page)]) {
			await page.getByRole('button', { name: 'Clear' }).click();
			await target.focus();
			await page.keyboard.down('Enter');
			await expectLog(page, completed('keyboard'));
			await page.keyboard.up('Enter');
			await page.keyboard.down('Space');
			await expectLog(page, [...completed('keyboard'), 'pressstart keyboard']);
			await page.keyboard.up('Space');
			await expectLog(page, [...completed('keyboard'), ...completed('keyboard')]);
		}
	});

	test('links follow Enter only', async ({ page }) => {
		await link(page).press('Space');
		await expectLog(page, []);
		await link(page).press('Enter');
		await expectLog(page, completed('keyboard'));
		expect(page.url()).toContain('#link');
	});

	test('losing focus or the window ends the press', async ({ page }) => {
		await custom(page).focus();
		await page.keyboard.down('Space');
		await link(page).focus();
		await page.keyboard.up('Space');
		await expectLog(page, abandoned('keyboard'));

		await custom(page).focus();
		await page.keyboard.down('Space');
		await page.evaluate(() => window.dispatchEvent(new FocusEvent('blur')));
		// The key is still down, so it repeats.
		await page.keyboard.down('Space');
		await page.keyboard.up('Space');
		await expectLog(page, [...abandoned('keyboard'), ...abandoned('keyboard')]);
	});
});

test('a right click while held ends the press, and the release does not click', async ({ page }) => {
	await button(page).hover();
	await page.mouse.down();
	await page.mouse.down({ button: 'right' });
	await page.mouse.up({ button: 'right' });
	await page.mouse.up();
	await expectLog(page, abandoned('mouse'));
	await expect(page.locator('output')).toHaveText('0');

	await button(page).click();
	await expectLog(page, [...abandoned('mouse'), ...completed('mouse')]);
	await expect(page.locator('output')).toHaveText('1');
});

test('releasing Command ends a key press, because macOS hides the other keyup', async ({ page }) => {
	await custom(page).focus();
	await page.keyboard.down('Space');
	await page.keyboard.down('Meta');
	await page.keyboard.up('Meta');
	await expectLog(page, abandoned('keyboard'));
	await page.keyboard.up('Space');
	await expectLog(page, abandoned('keyboard'));
});

test('a virtual press still counts after an abandoned one', async ({ page }) => {
	await button(page).hover();
	await page.mouse.down();
	await page.mouse.move(600, 500);
	await page.mouse.up();
	await button(page).evaluate((element) =>
		element.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }))
	);
	await expectLog(page, [...abandoned('mouse'), ...completed('virtual')]);
});

test('a new handler during a press does not end it', async ({ page }) => {
	await button(page).hover();
	await page.mouse.down();
	await toggle(page, 'Count twice');
	await page.mouse.up();
	await expectLog(page, [...completed('mouse'), 'press again']);
});

test('dragging a link ends the press', async ({ page }) => {
	await link(page).hover();
	await page.mouse.down();
	await page.mouse.move(400, 400, { steps: 10 });
	await page.mouse.up();
	await expectLog(page, abandoned('mouse'));
});

test.describe('pressed look', () => {
	const changes = (page: Page) => page.getByTestId('changes');

	test('follows the pointer off the element and back', async ({ page }) => {
		await button(page).hover();
		await page.mouse.down();
		await expect(changes(page)).toHaveText('true');
		await page.mouse.move(600, 500);
		await expect(changes(page)).toHaveText('true false');
		await button(page).hover();
		await expect(changes(page)).toHaveText('true false true');
		await page.mouse.up();
		await expect(changes(page)).toHaveText('true false true false');
		await expectLog(page, completed('mouse'));
	});

	test('ends once when released outside', async ({ page }) => {
		await button(page).hover();
		await page.mouse.down();
		await page.mouse.move(600, 500);
		await page.mouse.up();
		await expectLog(page, abandoned('mouse'));
		await expect(changes(page)).toHaveText('true false');
	});

	test('covers Space, and ends when disabled', async ({ page }) => {
		await button(page).press('Space');
		await expect(changes(page)).toHaveText('true false');
		await button(page).hover();
		await page.mouse.down();
		await toggle(page, 'Disabled');
		await expect(changes(page)).toHaveText('true false true false');
		await page.mouse.up();
		await expectLog(page, [...completed('keyboard'), ...abandoned('mouse')]);
	});

	test('is not called for a virtual press', async ({ page }) => {
		await button(page).evaluate((element: HTMLElement) => element.click());
		await expectLog(page, completed('virtual'));
		await expect(changes(page)).toHaveText('');
	});
});

test('a click with no pointer or key is a virtual press', async ({ page }) => {
	await button(page).evaluate((element: HTMLElement) => element.click());
	await expectLog(page, completed('virtual'));
});

test('disabling or removing the element ends the press once', async ({ page }) => {
	await button(page).hover();
	await page.mouse.down();
	await toggle(page, 'Disabled');
	await page.mouse.up();
	await expectLog(page, abandoned('mouse'));

	await button(page).click();
	await expectLog(page, abandoned('mouse'));

	await toggle(page, 'Disabled');
	await button(page).hover();
	await page.mouse.down();
	await toggle(page, 'Show button');
	await page.mouse.up();
	await expectLog(page, [...abandoned('mouse'), ...abandoned('mouse')]);
});
