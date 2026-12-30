import { expect, test, type Locator, type Page } from '@playwright/test';

const light = (page: Page) => page.getByTestId('light');
const color = (part: Locator) => part.evaluate((element) => getComputedStyle(element).color);

test.beforeEach(async ({ page }) => {
	// Colours and heights change at once, so they can be read straight away.
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('/trace', { waitUntil: 'networkidle' });
});

test('a line is plain text, and its icon is not read', async ({ page }) => {
	await expect(light(page).getByTestId('status')).toMatchAriaSnapshot(
		'- text: Ran pnpm install Failed to run pnpm lint Running pnpm build Run pnpm test'
	);
	await expect(light(page).getByTestId('status').locator('[tabindex], button, a')).toHaveCount(0);
});

test('a long title is cut off, and the description is not', async ({ page }) => {
	const line = light(page).getByTestId('long');
	const cut = (text: string) =>
		line.getByText(text).evaluate((element) => element.scrollWidth > element.clientWidth);
	expect(await cut('Edited')).toBe(true);
	expect(await cut('+48')).toBe(false);
	const [row, count] = await Promise.all([line.boundingBox(), line.getByText('+48').boundingBox()]);
	expect(count!.x + count!.width).toBeLessThanOrEqual(row!.x + row!.width + 1);
});

test('only a running title moves, and not under reduced motion', async ({ page }) => {
	const animation = (text: string) =>
		light(page)
			.getByText(text, { exact: true })
			.evaluate((element) => {
				const { animationName, maskImage } = getComputedStyle(element);
				return { moves: animationName !== 'none', masked: maskImage !== 'none' };
			});
	expect(await animation('Running pnpm build')).toEqual({ moves: false, masked: false });
	await page.emulateMedia({ reducedMotion: 'no-preference' });
	expect(await animation('Running pnpm build')).toEqual({ moves: true, masked: true });
	expect(await animation('Run pnpm test')).toEqual({ moves: false, masked: false });
	// A line inside a running row has its own status.
	expect(await animation('Read the last twelve deploys')).toEqual({ moves: false, masked: false });
});

test('a row opens and closes by pointer and keyboard, and says who did it', async ({ page }) => {
	const row = light(page).getByRole('button', { name: 'Ran node --version 1s' });
	const output = light(page).getByText('v24.18.0');
	await expect(row).toHaveAttribute('type', 'button');
	await expect(row).toHaveAttribute('aria-expanded', 'false');
	await expect(output).toBeHidden();
	await row.click();
	await expect(row).toHaveAttribute('aria-expanded', 'true');
	await expect(output).toBeVisible();
	await row.press('Enter');
	await expect(output).toBeHidden();
	await row.press('Space');
	await expect(output).toBeVisible();
	await expect(page.getByTestId('log').getByRole('listitem')).toHaveText([
		'true user:press',
		'false user:press',
		'true user:press'
	]);
});

test('the app can open a bound row, without a call back', async ({ page }) => {
	const output = light(page).getByText('v24.18.0');
	const toggle = page.getByRole('button', { name: 'Toggle from the app' });
	await toggle.click();
	await expect(output).toBeVisible();
	await light(page).getByRole('button', { name: 'Ran node' }).click();
	await expect(output).toBeHidden();
	// The press reached the app, so its next toggle opens again.
	await toggle.click();
	await expect(output).toBeVisible();
	await expect(page.getByTestId('log').getByRole('listitem')).toHaveCount(1);
});

test('the browser can reveal a closed detail', async ({ page }) => {
	const supported = await page.evaluate(() => 'onbeforematch' in document.body);
	test.skip(!supported, 'This browser has no hidden="until-found"');
	await page.getByRole('link', { name: 'To the output' }).click();
	await expect(light(page).getByText('v24.18.0')).toBeVisible();
	await expect(page.getByTestId('log').getByRole('listitem')).toHaveText(['true browser:reveal']);
});

test('inner rows leave the tab order with the outer one, and stay as they were', async ({ page }) => {
	const outer = light(page).getByRole('button', { name: 'Looking into' });
	const inner = light(page).getByRole('button', { name: 'Failed to run pnpm build' });
	await inner.click();
	await outer.click();
	await expect(inner).toBeHidden();
	await expect(outer).toHaveAttribute('aria-expanded', 'false');
	await outer.focus();
	// WebKit does not stop at links, so go to the next button either way.
	await page.keyboard.press('Tab');
	await expect(light(page).getByTestId('outer').locator(':focus')).toHaveCount(0);
	await outer.click();
	await expect(light(page).getByText('Exit code 1')).toBeVisible();
});

test('a streaming row follows the work until the reader chooses', async ({ page }) => {
	const stream = page.getByTestId('stream');
	const text = stream.getByText('I should check');
	await expect(text).toBeVisible();
	await page.getByRole('button', { name: 'Finish' }).click();
	await expect(text).toBeHidden();
	await page.getByRole('button', { name: 'Run again' }).click();
	await expect(text).toBeVisible();

	await stream.getByRole('button').click();
	await expect(text).toBeHidden();
	await page.getByRole('button', { name: 'Finish' }).click();
	await page.getByRole('button', { name: 'Run again' }).click();
	await expect(text).toBeHidden();
});

test('a link or button around a line looks like the line and keeps its own behaviour', async ({
	page
}) => {
	const link = light(page).getByRole('link', { name: 'Svelte docs (opens in a new tab)' });
	const button = light(page).getByRole('button', { name: 'Added lib/redirect.ts' });
	const width = (await light(page).getByTestId('status').boundingBox())!.width;
	for (const wrapper of [link, button]) {
		await expect(wrapper).toHaveCSS('text-decoration-line', 'none');
		await expect(wrapper).toHaveCSS('border-top-width', '0px');
		await expect(wrapper).toHaveCSS('padding-left', '0px');
		expect((await wrapper.boundingBox())!.width).toBeLessThan(width * 0.8);
	}
	await button.press('Enter');
	const dialog = page.getByRole('dialog', { name: 'Diff' });
	await expect(dialog).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(dialog).toBeHidden();
	await expect(button).toBeFocused();
	await expect(button).toHaveCSS('outline-style', 'solid');
});

test('only lines that do something react to hover, and an error keeps its colour', async ({
	page
}) => {
	const rows = light(page);
	for (const [text, reacts] of [
		['Ran pnpm install', false],
		['Nothing to revert', false],
		['Failed to run pnpm build --filter=checkout --force', false],
		['Ran node --version', true],
		['Added lib/redirect.ts', true]
	] as const) {
		const title = rows.getByText(text, { exact: true });
		const before = await color(title);
		await title.hover({ force: true });
		expect((await color(title)) !== before, text).toBe(reacts);
	}
});

test('right to left, the chevron and the rule are mirrored', async ({ page }) => {
	const rtl = page.getByTestId('rtl');
	const chevron = rtl.locator('svg');
	await expect(chevron).toHaveCSS('scale', '-1 1');
	await rtl.getByRole('button').click();
	await expect(chevron).toHaveCSS('rotate', '-90deg');
	const detail = rtl.getByText('أربعة ملفات');
	await expect(detail).toHaveCSS('border-right-width', '1px');
	await expect(detail).toHaveCSS('border-left-width', '0px');
});

test('works before scripts run', async ({ browser }) => {
	const page = await browser.newPage({ javaScriptEnabled: false });
	await page.goto('/trace');
	await expect(page.getByTestId('stream').getByText('I should check')).toBeVisible();
	await expect(light(page).getByText('v24.18.0')).toBeHidden();
	await page.close();
});
