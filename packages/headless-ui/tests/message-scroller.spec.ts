import { expect, test, type Page } from '@playwright/test';

const viewport = (page: Page) => page.getByRole('region', { name: 'Messages' });
const press = (page: Page, name: string) =>
	page.getByRole('button', { name, exact: true }).click();
const status = (page: Page) => page.locator('output');

/** How far the end is below the view. */
const left = (page: Page) =>
	viewport(page).evaluate((node) => node.scrollHeight - node.clientHeight - node.scrollTop);
const position = (page: Page) => viewport(page).evaluate((node) => node.scrollTop);
/** How far a message is from the top of the view. */
const top = (page: Page, id: string) =>
	page
		.locator(`[data-message-id="${id}"]`)
		.evaluate(
			(node) =>
				node.getBoundingClientRect().top -
				node.closest('[role="region"]')!.getBoundingClientRect().top -
				1
		);

/** Two frames, so that everything that reacts to a change is done. */
const settle = (page: Page) =>
	page.evaluate(
		() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
	);

async function wheel(page: Page, by: number) {
	await viewport(page).hover({ position: { x: 150, y: 50 } });
	const before = await position(page);
	await page.mouse.wheel(0, by);
	await expect.poll(() => position(page)).not.toBe(before);
	// Wait until the browser's own smooth scrolling is over.
	let last = NaN;
	await expect
		.poll(async () => {
			const now = await position(page);
			const same = now === last;
			last = now;
			return same;
		})
		.toBe(true);
}

async function open(page: Page, query = '') {
	await page.goto(`/message-scroller?${query}`, { waitUntil: 'networkidle' });
	await expect(page.locator('[data-pending-scroll]')).toHaveCount(0);
	await settle(page);
}

test.describe('opening', () => {
	test('at the end, and follows', async ({ page }) => {
		await open(page);
		expect(await left(page)).toBeLessThanOrEqual(1);
		await expect(status(page)).toContainText('following');
	});

	test('at the start', async ({ page }) => {
		await open(page, 'open=start');
		expect(await position(page)).toBe(0);
		await expect(status(page)).toContainText('free');
		await expect(status(page)).toContainText('in view:m0,m1,m2,m3');
	});

	test('at the last turn, with some of the message before it', async ({ page }) => {
		await open(page, 'open=last-anchor');
		expect(await top(page, 'm18')).toBeCloseTo(64, 0);
		await expect(status(page)).toContainText('free turn:m18');
	});

	test('is marked until it is in place, from the server on', async ({ request }) => {
		const html = await (await request.get('/message-scroller')).text();
		expect(html).toContain('data-pending-scroll');
	});

	test('an empty list opens when the first message comes', async ({ page }) => {
		await open(page, 'empty');
		await press(page, 'Send with long reply');
		await settle(page);
		expect(await left(page)).toBeLessThanOrEqual(1);
	});

	test('another conversation opens again', async ({ page }) => {
		await open(page, 'open=start');
		await wheel(page, 300);
		await press(page, 'Other conversation');
		await settle(page);
		expect(await position(page)).toBe(0);
	});
});

test.describe('following', () => {
	test('stays at the end as the last message grows', async ({ page }) => {
		await open(page);
		await press(page, 'Grow a lot');
		await settle(page);
		expect(await left(page)).toBeLessThanOrEqual(1);
	});

	test('scrolling up stops it, and back down resumes it', async ({ page }) => {
		await open(page);
		await wheel(page, -200);
		await expect(status(page)).toContainText('free');
		const before = await position(page);
		await press(page, 'Grow');
		await settle(page);
		expect(await position(page)).toBe(before);

		await wheel(page, 2000);
		await expect(status(page)).toContainText('following');
		await press(page, 'Grow');
		await settle(page);
		expect(await left(page)).toBeLessThanOrEqual(1);
	});

	test('the reader can get away while a reply streams in', async ({ page }) => {
		await open(page);
		await press(page, 'Stream');
		await viewport(page).hover({ position: { x: 150, y: 50 } });
		await page.waitForTimeout(200);
		await page.mouse.wheel(0, -150);
		await expect(status(page)).toContainText('free');
		await page.waitForTimeout(300);
		const before = await position(page);
		await page.waitForTimeout(300);
		expect(await position(page)).toBe(before);
	});

	test('so can the keyboard', async ({ page }) => {
		await open(page);
		await press(page, 'Stream');
		await viewport(page).focus();
		await page.waitForTimeout(200);
		await page.keyboard.press('PageUp');
		await expect(status(page)).toContainText('free');
		await expect.poll(() => left(page)).toBeGreaterThan(100);
	});

	test('scrolling something inside a message does not stop it', async ({ page }) => {
		await open(page);
		const inner = page.getByTestId('inner');
		await inner.evaluate((node) => (node.scrollTop = 500));
		await inner.hover();
		await page.mouse.wheel(0, -100);
		await expect.poll(() => inner.evaluate((node) => node.scrollTop)).toBeLessThan(500);
		await expect(status(page)).toContainText('following');
	});

	test('the keyboard stops it too', async ({ page }) => {
		await open(page);
		await viewport(page).focus();
		await page.keyboard.press('PageUp');
		await expect(status(page)).toContainText('free');
	});

	test('a shorter list is not the reader scrolling up', async ({ page }) => {
		await open(page);
		await press(page, 'Remove last');
		await settle(page);
		expect(await left(page)).toBeLessThanOrEqual(1);
		await expect(status(page)).toContainText('following');
	});

	test('never happens without autoScroll', async ({ page }) => {
		await open(page, 'still');
		await expect(status(page)).toContainText('free');
		const before = await position(page);
		await press(page, 'Grow');
		await settle(page);
		expect(await position(page)).toBe(before);
	});

	test('autoScroll can change', async ({ page }) => {
		await open(page);
		await page.getByLabel('Auto scroll').uncheck();
		await expect(status(page)).toContainText('free');
		await page.getByLabel('Auto scroll').check();
		await expect(status(page)).toContainText('following');
	});
});

test.describe('a new turn', () => {
	test('moves near the top, and stays there until the reply fills the view', async ({ page }) => {
		await open(page);
		await press(page, 'Send');
		await settle(page);
		expect(await top(page, 'm20')).toBeCloseTo(64, 0);
		await press(page, 'Grow');
		await settle(page);
		expect(await top(page, 'm20')).toBeCloseTo(64, 0);
		await expect(status(page)).toContainText('following turn:m20');

		await press(page, 'Grow a lot');
		await settle(page);
		expect(await left(page)).toBeLessThanOrEqual(1);
		expect(await top(page, 'm20')).toBeLessThan(0);
	});

	test('with a long reply shows its start, and does not follow', async ({ page }) => {
		await open(page);
		await press(page, 'Send with long reply');
		await settle(page);
		expect(await top(page, 'm20')).toBeCloseTo(64, 0);
		await expect(status(page)).toContainText('free');
	});

	test('shows even after scrolling away, and without autoScroll', async ({ page }) => {
		await open(page, 'still');
		await wheel(page, -600);
		await press(page, 'Send');
		await settle(page);
		expect(await top(page, 'm20')).toBeCloseTo(64, 0);
		await press(page, 'Grow a lot');
		await settle(page);
		expect(await top(page, 'm20')).toBeCloseTo(64, 0);
	});
});

test.describe('keeping the place', () => {
	test('when older messages load at the very top', async ({ page }) => {
		await open(page, 'open=start');
		await press(page, 'Load older');
		await settle(page);
		expect(await top(page, 'm0')).toBeCloseTo(0, 0);
	});

	test('when older messages load in the middle', async ({ page }) => {
		await open(page, 'open=start');
		await wheel(page, 250);
		const before = await top(page, 'm3');
		await press(page, 'Load older');
		await settle(page);
		expect(await top(page, 'm3')).toBeCloseTo(before, 0);
	});

	test('while hidden and shown again', async ({ page }) => {
		await open(page, 'open=start');
		await wheel(page, 250);
		const before = await top(page, 'm3');
		await page.getByLabel('Hidden').check();
		await settle(page);
		await page.getByLabel('Hidden').uncheck();
		await settle(page);
		expect(await top(page, 'm3')).toBeCloseTo(before, 0);
		await expect(status(page)).toContainText('free');
	});
});

test.describe('jumping', () => {
	test('puts a message where asked, and stops following', async ({ page }) => {
		await open(page);
		await press(page, 'To m6');
		expect(await top(page, 'm6')).toBeCloseTo(0, 0);
		await expect(status(page)).toContainText('free');
		await press(page, 'To m6 center');
		expect(await top(page, 'm6')).toBeCloseTo(150, 0);
		await press(page, 'To m6 nearest');
		expect(await top(page, 'm6')).toBeCloseTo(150, 0);
	});

	test('smoothly to the last message does not start following', async ({ page }) => {
		await open(page, 'open=start');
		await press(page, 'To m19 end');
		await expect.poll(() => left(page)).toBeLessThanOrEqual(1);
		await settle(page);
		await expect(status(page)).toContainText('free');
	});

	test('the buttons go to each edge, and are inert there', async ({ page }) => {
		await open(page);
		const latest = page.getByText('Latest', { exact: true });
		await expect(latest).toHaveJSProperty('inert', true);
		await press(page, 'First');
		await expect.poll(() => position(page)).toBe(0);
		await expect(latest).toHaveJSProperty('inert', false);
		await press(page, 'Latest');
		await expect(status(page)).toContainText('following');
		await expect.poll(() => left(page)).toBeLessThanOrEqual(1);
	});

	test('a button that turns inert hands its focus to the messages', async ({ page }) => {
		await open(page, 'open=start');
		await page.getByRole('button', { name: 'Latest' }).focus();
		await page.keyboard.press('Enter');
		await expect(viewport(page)).toBeFocused();
	});

	test('less motion makes it instant', async ({ page }) => {
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await open(page);
		await press(page, 'First');
		expect(await position(page)).toBe(0);
	});
});

test('new messages are announced', async ({ page }) => {
	await open(page);
	await expect(page.getByRole('log')).toHaveAttribute('aria-relevant', 'additions');
});
