import { expect, test, type Locator } from '@playwright/test';

test.beforeEach(async ({ page }) => {
	await page.goto('/switch', { waitUntil: 'networkidle' });
});

/** Free space on each side of the thumb, inside the border and padding. */
const gaps = (control: Locator) =>
	control.evaluate((element) => {
		const thumb = getComputedStyle(element, '::before');
		const start = parseFloat(thumb.marginInlineStart);
		return { start, end: element.clientWidth - 2 - parseFloat(thumb.width) - start };
	});

const colors = (control: Locator) =>
	control.evaluate((element) => ({
		track: getComputedStyle(element).backgroundColor,
		thumb: getComputedStyle(element, '::before').backgroundColor,
		border: getComputedStyle(element).borderTopColor
	}));

test('is a switch that a click, its label and Space flip', async ({ page }) => {
	const airplane = page.getByRole('switch', { name: 'Airplane mode' });
	const state = page.getByTestId('airplane');
	await expect(airplane).not.toBeChecked();
	await airplane.click();
	await expect(airplane).toBeChecked();
	await expect(state).toHaveText('on');
	await page.getByText('Airplane mode', { exact: true }).click();
	await expect(state).toHaveText('off');
	await airplane.press('Space');
	await expect(state).toHaveText('on');
	await expect(airplane).toBeFocused();
});

test('shows a ring on keyboard focus, not after a click', async ({ page }) => {
	const airplane = page.getByRole('switch', { name: 'Airplane mode' });
	await airplane.focus();
	await expect(airplane).toHaveCSS('outline-style', 'solid');
	await airplane.blur();
	await airplane.click();
	await expect(airplane).toHaveCSS('outline-style', 'none');
});

test('oncheckedchange runs for the user, not for the app', async ({ page }) => {
	const airplane = page.getByRole('switch', { name: 'Airplane mode' });
	const calls = page.getByTestId('calls');
	await page.getByRole('button', { name: 'Flip from the app' }).click();
	await expect(airplane).toBeChecked();
	await expect(calls).toHaveText('');
	await airplane.click();
	await expect(calls).toHaveText('false');
	await airplane.click();
	await expect(calls).toHaveText('false true');
});

test('oncheckedchange can set it back', async ({ page }) => {
	const guarded = page.getByRole('switch', { name: 'Goes back off by itself' });
	for (let i = 0; i < 2; i++) {
		await guarded.click();
		await expect(guarded).not.toBeChecked();
	}
});

test('the thumb goes from one end to the other', async ({ page }) => {
	const airplane = page.getByRole('switch', { name: 'Airplane mode' });
	await expect.poll(() => gaps(airplane)).toEqual({ start: 0, end: 12 });
	await airplane.click();
	await expect.poll(() => gaps(airplane)).toEqual({ start: 12, end: 0 });
	await expect.poll(() => gaps(page.getByRole('switch', { name: 'Small' }))).toEqual({
		start: 8,
		end: 0
	});
});

test('in right-to-left text, on is on the left', async ({ page }) => {
	const thumbMargins = page.getByRole('switch', { name: 'وضع الطيران' }).evaluate((element) => {
		const { marginLeft, marginRight } = getComputedStyle(element, '::before');
		return { marginLeft, marginRight };
	});
	expect(await thumbMargins).toEqual({ marginLeft: '0px', marginRight: '12px' });
});

test('takes at least 24px to press, in both sizes', async ({ page }) => {
	for (const name of ['Airplane mode', 'Small']) {
		const control = page.getByRole('switch', { name });
		const hits = await control.evaluate((element) => {
			const { x, y, width, height } = element.getBoundingClientRect();
			return [-11.5, 11.5].map(
				(offset) => document.elementFromPoint(x + width / 2, y + height / 2 + offset) === element
			);
		});
		expect(hits, name).toEqual([true, true]);
		// Firefox rounds the mouse position to whole pixels, so this one stays clear of the edge.
		const before = await control.isChecked();
		const box = (await control.boundingBox())!;
		await page.mouse.click(box.x + box.width / 2, box.y - 2);
		await expect(control).toBeChecked({ checked: !before });
	}
});

test('takes its description, error and state from the Field', async ({ page }) => {
	const share = page.getByRole('switch', { name: 'Share across devices' });
	await expect(share).toHaveAccessibleDescription(/^Focus turns off/);
	await page.getByTestId('card').click({ position: { x: 5, y: 5 } });
	await expect(share).not.toBeChecked();

	const terms = page.getByRole('switch', { name: 'Accept the terms' });
	await expect(terms).toHaveAttribute('aria-invalid', 'true');
	await expect(terms).toHaveAccessibleDescription('Accept the terms to continue.');
	expect((await colors(terms)).border).not.toBe('rgba(0, 0, 0, 0)');
	await terms.click();
	await expect(terms).not.toHaveAttribute('aria-invalid');

	const disabled = page.getByRole('switch', { name: 'Disabled, on' });
	await expect(disabled).toBeDisabled();
	// Playwright would wait for the label's control to be enabled.
	await page.getByText('Disabled, on').click({ force: true });
	await expect(disabled).toBeChecked();
});

test('a form sends it while on, and checks required', async ({ page }) => {
	const sent = page.getByTestId('sent');
	const send = page.getByRole('button', { name: 'Send' });
	const backup = page.getByRole('switch', { name: 'Backup' });
	await send.click();
	await expect(backup).toBeFocused();
	await expect(sent).toHaveText('');
	await backup.click();
	await send.click();
	await expect(sent).toHaveText('wifi=on&backup=daily');
	await page.getByRole('switch', { name: 'Wi-Fi' }).click();
	await send.click();
	await expect(sent).toHaveText('backup=daily');
});

test('a form reset goes back to defaultChecked, and the binding follows', async ({ page }) => {
	const wifi = page.getByRole('switch', { name: 'Wi-Fi' });
	const backup = page.getByRole('switch', { name: 'Backup' });
	const state = page.getByTestId('wifi');
	await expect(wifi).toBeChecked();
	await expect(wifi).toHaveClass(/mine/);
	await expect(state).toHaveText('on');
	await wifi.click();
	await backup.click();
	await expect(state).toHaveText('off');
	await page.getByRole('button', { name: 'Reset' }).click();
	await expect(wifi).toBeChecked();
	await expect(state).toHaveText('on');
	await expect(backup).not.toBeChecked();
});

test('does not animate under reduced motion', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	const airplane = page.getByRole('switch', { name: 'Airplane mode' });
	const durations = await airplane.evaluate((element) =>
		[undefined, '::before'].map((part) => getComputedStyle(element, part).transitionDuration)
	);
	for (const duration of durations) expect(duration).toMatch(/^0s(, 0s)*$/);
});

test('the thumb stays visible in forced colours', async ({ page }) => {
	await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' });
	for (const name of ['Airplane mode', 'Small', 'Disabled, off', 'Disabled, on']) {
		const { track, thumb } = await colors(page.getByRole('switch', { name }));
		expect(thumb, name).not.toBe(track);
	}
});

test.describe('without JavaScript', () => {
	test.use({ javaScriptEnabled: false });
	test('starts in the right state', async ({ page }) => {
		await expect(page.getByRole('switch', { name: 'Wi-Fi' })).toBeChecked();
		await expect(page.getByRole('switch', { name: 'Small' })).toBeChecked();
		await expect(page.getByRole('switch', { name: 'Airplane mode' })).not.toBeChecked();
	});
});
