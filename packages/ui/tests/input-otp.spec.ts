import { expect, test, type Locator, type Page } from '@playwright/test';

test.beforeEach(async ({ page }) => {
	await page.goto('/input-otp', { waitUntil: 'networkidle' });
});

const root = (input: Locator) => input.locator('..');
const slots = (input: Locator) => root(input).locator('.slot');
const active = (input: Locator) =>
	slots(input).evaluateAll((all) =>
		all.flatMap((slot, index) => (getComputedStyle(slot).outlineStyle === 'solid' ? [index] : []))
	);
const expectActive = (input: Locator, expected: number[]) =>
	expect.poll(() => active(input)).toEqual(expected);
const shown = (input: Locator) =>
	slots(input).evaluateAll((all) => all.map((slot) => slot.textContent?.trim() || '_').join(''));

const paste = (input: Locator, text: string) =>
	input.evaluate((element, text) => {
		const clipboardData = new DataTransfer();
		clipboardData.setData('text/plain', text);
		const event = new ClipboardEvent('paste', { clipboardData, bubbles: true, cancelable: true });
		// Firefox ignores the data given to the constructor.
		if (!event.clipboardData?.getData('text'))
			Object.defineProperty(event, 'clipboardData', { value: clipboardData });
		element.dispatchEvent(event);
	}, text);

const clickSlot = async (page: Page, input: Locator, index: number) => {
	await input.scrollIntoViewIfNeeded();
	const box = (await slots(input).nth(index).boundingBox())!;
	await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
};

test('typing fills the slots and completes once', async ({ page }) => {
	const code = page.getByLabel('Verification code');
	await code.focus();
	await expectActive(code, [0]);
	await page.keyboard.type('12x 345');
	expect(await shown(code)).toBe('12345_');
	await expectActive(code, [5]);
	await expect(page.getByTestId('completed')).toHaveText('');
	await page.keyboard.type('6');
	await expect(code).toHaveValue('123456');
	await expect(page.getByTestId('value')).toHaveText('123456');
	await expect(page.getByTestId('completed')).toHaveText('123456');
	await expectActive(code, [5]);
	await page.keyboard.type('7');
	await expect(code).toHaveValue('123457');
	await expect(page.getByTestId('completed')).toHaveText('123456 123457');
});

test('a value set from outside shows, but does not complete', async ({ page }) => {
	await page.getByRole('button', { name: 'Set 654321' }).click();
	const code = page.getByLabel('Verification code');
	await expect(code).toHaveValue('654321');
	expect(await shown(code)).toBe('654321');
	await expect(page.getByTestId('completed')).toHaveText('');
});

test('a click picks the nearest slot, and typing replaces it', async ({ page }) => {
	const code = page.getByLabel('Verification code');
	await code.fill('1234');
	await clickSlot(page, code, 1);
	await expectActive(code, [1]);
	await page.keyboard.type('9');
	await expect(code).toHaveValue('1934');
	await expectActive(code, [2]);
	await clickSlot(page, code, 5);
	await expectActive(code, [4]);
	// The separator is between slots 2 and 3; its left edge is nearest to 2.
	const separator = (await root(code).locator('.separator').boundingBox())!;
	await page.mouse.click(separator.x + 1, separator.y + 5);
	await expectActive(code, [2]);
});

test('keys move between slots, extend the selection and erase', async ({ page }) => {
	const code = page.getByLabel('Verification code');
	await code.fill('123456');
	await clickSlot(page, code, 3);
	await page.keyboard.press('ArrowLeft');
	await expectActive(code, [2]);
	await page.keyboard.press('ArrowRight');
	await page.keyboard.press('ArrowRight');
	await expectActive(code, [4]);
	await page.keyboard.press('Shift+ArrowLeft');
	await page.keyboard.press('Shift+ArrowLeft');
	await expectActive(code, [2, 3, 4]);
	await page.keyboard.press('Shift+ArrowRight');
	await expectActive(code, [3, 4]);
	await page.keyboard.press('Backspace');
	await expect(code).toHaveValue('1236');
	await expectActive(code, [2]);
	await page.keyboard.press('Backspace');
	await expect(code).toHaveValue('126');
	await expectActive(code, [1]);
	await page.keyboard.press('Delete');
	await expect(code).toHaveValue('16');
	await expectActive(code, [1]);
	await page.keyboard.press('ControlOrMeta+a');
	await expectActive(code, [0, 1]);
	await page.keyboard.press('Backspace');
	await expect(code).toHaveValue('');
	await expectActive(code, [0]);
});

test('Tab goes to the first empty slot, or selects a full code', async ({ page }) => {
	const pin = page.getByLabel('PIN');
	await pin.focus();
	await expectActive(pin, [2]);
	await page.keyboard.type('34');
	await pin.blur();
	await expectActive(pin, []);
	await pin.focus();
	await expectActive(pin, [0, 1, 2, 3]);
	await page.keyboard.press('Tab');
	const invite = page.getByLabel('Invite code');
	await expect(invite).toBeFocused();
	await expectActive(invite, [0]);
	await page.keyboard.type('ab');
	await page.keyboard.press('Shift+Tab');
	await expectActive(pin, [0, 1, 2, 3]);
	await page.keyboard.press('Tab');
	await expectActive(invite, [2]);
});

test('paste drops what is not allowed and completes', async ({ page }) => {
	const code = page.getByLabel('Verification code');
	await code.focus();
	await paste(code, 'Code: 12');
	await expect(code).toHaveValue('12');
	await expectActive(code, [2]);
	await paste(code, '987-654');
	await expect(code).toHaveValue('987654');
	await expect(page.getByTestId('completed')).toHaveText('987654');
	await clickSlot(page, code, 1);
	await paste(code, 'hello');
	await expect(code).toHaveValue('987654');
	await paste(code, '11');
	await expect(code).toHaveValue('911654');
	await expectActive(code, [3]);
});

test('autofill, which sets the whole value, is cleaned and completes', async ({ page }) => {
	const code = page.getByLabel('Verification code');
	await code.fill('123-456');
	await expect(code).toHaveValue('123456');
	await expect(page.getByTestId('completed')).toHaveText('123456');
});

test('letters and digits, but nothing else, when both are allowed', async ({ page }) => {
	const invite = page.getByLabel('Invite code');
	await invite.focus();
	await page.keyboard.type('a-B 3');
	await expect(invite).toHaveValue('aB3');
	await expect(invite).toHaveAttribute('inputmode', 'text');
	await expect(invite).toHaveAttribute('autocomplete', 'off');
	await expect(root(invite)).toHaveClass(/mine/);
});

test('Hangul composition changes nothing', async ({ page, browserName }) => {
	test.skip(browserName !== 'chromium', 'only Chromium lets a test drive an input method');
	const code = page.getByLabel('Verification code');
	await code.fill('123');
	await clickSlot(page, code, 1);
	const client = await page.context().newCDPSession(page);
	for (const text of ['ㅎ', '하', '한'])
		await client.send('Input.imeSetComposition', { text, selectionStart: 1, selectionEnd: 1 });
	expect(await shown(code)).toBe('123___');
	await client.send('Input.insertText', { text: '한' });
	await expect(code).toHaveValue('123');
	await expect(page.getByTestId('value')).toHaveText('123');
	await expectActive(code, [1]);
	await page.keyboard.type('9');
	await expect(code).toHaveValue('193');
});

test('letters composed by a phone keyboard show at once, and can be cleared', async ({ page, browserName }) => {
	test.skip(browserName !== 'chromium', 'only Chromium lets a test drive an input method');
	const input = page.getByLabel('Cleared when full');
	await input.focus();
	const client = await page.context().newCDPSession(page);
	const compose = (text: string) =>
		client.send('Input.imeSetComposition', {
			text,
			selectionStart: text.length,
			selectionEnd: text.length
		});
	await compose('a');
	await compose('ab');
	expect(await shown(input)).toBe('ab_');
	await expectActive(input, [2]);
	await compose('abc');
	await expect(input).toHaveValue('');
	expect(await shown(input)).toBe('___');
});

test('an owner that clears a full code gets an empty input', async ({ page }) => {
	const input = page.getByLabel('Cleared when full');
	await input.focus();
	await page.keyboard.type('abc');
	await expect(input).toHaveValue('');
	await expectActive(input, [0]);
	await page.keyboard.type('de');
	await expect(input).toHaveValue('de');
});

test('submits its value, and refuses half a code', async ({ page }) => {
	const code = page.getByLabel('Verification code');
	const submit = page.getByRole('button', { name: 'Submit' });
	const pin = page.getByLabel('PIN');
	await pin.fill('0012');
	await submit.click();
	await expect(code).toBeFocused();
	await code.fill('123');
	await submit.click();
	await expect(page.getByTestId('sent')).toHaveText('');
	await code.fill('012345');
	await code.press('Enter');
	// The disabled one is left out.
	await expect(page.getByTestId('sent')).toHaveText('code=012345&pin=0012');
});

test('a form reset goes back to the first value without completing', async ({ page }) => {
	const code = page.getByLabel('Verification code');
	const pin = page.getByLabel('PIN');
	await code.fill('123');
	await pin.fill('9876');
	await page.getByRole('button', { name: 'Reset' }).click();
	await expect(code).toHaveValue('');
	await expect(page.getByTestId('value')).toHaveText('');
	await expect(pin).toHaveValue('12');
	expect(await shown(pin)).toBe('12__');
	await expect(page.getByTestId('completed')).toHaveText('');
	await pin.focus();
	await page.keyboard.type('34');
	await expect(pin).toHaveValue('1234');
});

test('a cancelled reset changes nothing', async ({ page }) => {
	await page.evaluate(() => window.addEventListener('reset', (event) => event.preventDefault()));
	const code = page.getByLabel('Verification code');
	await code.fill('123');
	await page.getByRole('button', { name: 'Reset' }).click();
	// Typing on proves that both the input and the bound value kept it.
	await code.focus();
	await page.keyboard.type('4');
	await expect(code).toHaveValue('1234');
	await expect(page.getByTestId('value')).toHaveText('1234');
});

test('takes its label, description, error and state from the Field', async ({ page }) => {
	const code = page.getByRole('textbox', { name: 'Verification code' });
	await expect(code).toHaveAccessibleDescription('We sent it to your phone.');
	await expect(code).toHaveAttribute('required');
	await expect(code).toHaveAttribute('autocomplete', 'one-time-code');
	await expect(code).toHaveAttribute('inputmode', 'numeric');
	await page.getByText('Verification code').click();
	await expect(code).toBeFocused();

	const expired = page.getByLabel('Expired code');
	await expect(expired).toHaveAttribute('aria-invalid', 'true');
	await expect(expired).toHaveAccessibleDescription('This code has expired.');
	const border = () => slots(expired).first().evaluate((slot) => getComputedStyle(slot).borderColor);
	const red = await border();
	await expired.fill('1');
	await expect(expired).not.toHaveAttribute('aria-invalid');
	await expect.poll(border).not.toBe(red);

	const locked = page.getByLabel('Locked code');
	await expect(locked).toBeDisabled();
	await expect(root(locked)).toHaveCSS('opacity', '0.5');
	await clickSlot(page, locked, 2);
	await expectActive(locked, []);
});

test('nothing looks focused once a focused input is disabled', async ({ page }) => {
	const code = page.getByLabel('Verification code');
	await code.focus();
	await expectActive(code, [0]);
	await code.evaluate((input: HTMLInputElement) => (input.disabled = true));
	await expectActive(code, []);
});

test('reads left to right in a right-to-left page', async ({ page }) => {
	const code = page.getByLabel('رمز التحقق');
	const boxes = await slots(code).evaluateAll((all) => all.map((s) => s.getBoundingClientRect().x));
	expect(boxes).toEqual([...boxes].sort((a, b) => a - b));
	// It still starts at the right edge, like the label.
	const right = (locator: Locator) =>
		locator.evaluate((element) => element.getBoundingClientRect().right);
	expect(await right(root(code))).toBeCloseTo(await right(page.getByText('رمز التحقق')), 0);
	await clickSlot(page, code, 3);
	await page.keyboard.press('ArrowLeft');
	await expectActive(code, [2]);
	await page.keyboard.type('9');
	await expect(code).toHaveValue('1294');
});

test('the text of the input itself is never seen, and iOS does not zoom', async ({ page }) => {
	const code = page.getByLabel('Verification code');
	await expect(code).toHaveCSS('font-size', '16px');
	await expect(code).toHaveCSS('opacity', '1');
	for (const forcedColors of ['none', 'active'] as const) {
		await page.emulateMedia({ forcedColors });
		await expect(code).toHaveCSS('-webkit-text-fill-color', 'rgba(0, 0, 0, 0)');
		await expect(code).toHaveCSS('color', 'rgba(0, 0, 0, 0)');
	}
});

test('the caret holds still under reduced motion', async ({ page }) => {
	const code = page.getByLabel('Verification code');
	await code.focus();
	const caret = slots(code).first().locator('.caret');
	await expect(caret).toBeVisible();
	await expect(caret).not.toHaveCSS('animation-name', 'none');
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await expect(caret).toHaveCSS('animation-name', 'none');
});

test('works by touch', async ({ browser, browserName, baseURL }) => {
	test.skip(browserName === 'firefox', 'Firefox cannot emulate a phone');
	const context = await browser.newContext({ baseURL: baseURL!, hasTouch: true });
	const page = await context.newPage();
	await page.goto('/input-otp', { waitUntil: 'networkidle' });
	const code = page.getByLabel('Verification code');
	await code.fill('123456');
	const box = (await slots(code).nth(4).boundingBox())!;
	await page.touchscreen.tap(box.x + 5, box.y + 5);
	await expectActive(code, [4]);
	await page.keyboard.type('9');
	await expect(code).toHaveValue('123496');
	await context.close();
});

test('text typed before the script ran is kept', async ({ page, browser, baseURL }) => {
	// The server's HTML already holds the first value.
	const html = await (await page.request.get('/input-otp')).text();
	expect(html).toMatch(/<input[^>]*name="pin"[^>]*value="12"|<input[^>]*value="12"[^>]*name="pin"/);

	const context = await browser.newContext({ baseURL: baseURL! });
	const slow = await context.newPage();
	let release = () => {};
	const held = new Promise<void>((resolve) => (release = resolve));
	await slow.route(/\.(js|ts|svelte|mjs)(\?|$)|@vite|\/@/, async (route) => {
		await held;
		await route.continue();
	});
	await slow.goto('/input-otp', { waitUntil: 'commit' });
	const code = slow.getByLabel('Verification code');
	await code.fill('12-3');
	release();
	await expect(slow.getByTestId('value')).toHaveText('123');
	await expect(code).toHaveValue('123');
	await context.close();
});
