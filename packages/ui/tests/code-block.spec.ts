import { expect, test, type Page } from '@playwright/test';

test.beforeEach(async ({ page }) => {
	await page.goto('/code-block', { waitUntil: 'networkidle' });
});

/** The text a user gets by selecting all of the code and copying it. */
const selected = (page: Page, block: string) =>
	page.getByTestId(block).locator('pre').evaluate((pre) => {
		const selection = getSelection();
		selection?.selectAllChildren(pre);
		return selection?.toString().replace(/\n$/, '');
	});

test('selecting the code keeps blank lines, and leaves out numbers and markers', async ({ page }) => {
	expect(await selected(page, 'file')).toBe(
		[
			'export function greet(name: string) {',
			'	const text = `Hello, ${name}`;',
			'',
			'	console.log(text);',
			'	return text;',
			'}'
		].join('\n')
	);
	expect(await selected(page, 'diff')).toBe(
		[
			'export function greet(name: string) {',
			"	return 'Hello, ' + name;",
			'	return `Hello, ${name}`;',
			'}',
			'',
			"greet('Ada');"
		].join('\n')
	);
});

test('numbers every line, from the number given', async ({ page }) => {
	const numbers = (block: string) =>
		page
			.getByTestId(block)
			.locator('.line')
			.evaluateAll((lines) => lines.map((line) => line.getAttribute('data-number')));
	expect(await numbers('file')).toEqual(['1', '2', '3', '4', '5', '6']);
	expect(await numbers('diff')).toEqual(['98', '99', '100', '101', '102', '103']);
});

test('every line has the same height, blank ones too', async ({ page }) => {
	const heights = await page
		.getByTestId('diff')
		.locator('.line')
		.evaluateAll((lines) => lines.map((line) => Math.round(line.getBoundingClientRect().height)));
	expect(new Set(heights).size).toBe(1);
});

test('a changed line has a sign, not only a colour', async ({ page }) => {
	const signs = await page
		.getByTestId('diff')
		.locator('.line')
		.evaluateAll((lines) => lines.map((line) => getComputedStyle(line, '::after').content));
	expect(signs).toEqual(['none', '"−"', '"+"', 'none', 'none', 'none']);
});

test('tokens keep their own look', async ({ page }) => {
	const code = page.getByTestId('tokens');
	await expect(code.getByText('// done')).toHaveCSS('font-style', 'italic');
	await expect(code.getByText('const')).toHaveCSS('color', 'rgb(215, 58, 73)');
	expect(await selected(page, 'tokens')).toBe('const answer = 42\n// done');
});

test('copies the value and says so', async ({ page, context, browserName }) => {
	test.skip(browserName !== 'chromium', 'only Chromium lets a test read the clipboard');
	await context.grantPermissions(['clipboard-read', 'clipboard-write']);
	const block = page.getByTestId('floating');
	await block.getByRole('button', { name: 'Copy command' }).click();
	await expect(block.getByRole('status')).toHaveText('Copied');
	expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('pnpm add svelte');
	await expect(block.getByRole('status')).toHaveText('', { timeout: 5000 });
});

test('says when the browser did not copy', async ({ page }) => {
	await page.evaluate(() => {
		navigator.clipboard.writeText = () => Promise.reject(new Error('no'));
	});
	const block = page.getByTestId('file');
	await block.getByRole('button', { name: 'Copy' }).click();
	await expect(block.getByRole('status')).toHaveText('Could not copy');
});

test('floating actions show on hover and on focus', async ({ page }) => {
	const block = page.getByTestId('floating');
	const actions = block.locator('.actions');
	await expect(actions).toHaveCSS('opacity', '0');
	await block.hover();
	await expect(actions).toHaveCSS('opacity', '1');
	await page.mouse.move(0, 0);
	await expect(actions).toHaveCSS('opacity', '0');
	await block.getByRole('button').focus();
	await expect(actions).toHaveCSS('opacity', '1');
});

test('a long line scrolls with the keyboard, or wraps', async ({ page }) => {
	const block = page.getByTestId('wrap');
	const pre = block.locator('pre');
	const overflows = () => pre.evaluate((element) => element.scrollWidth > element.clientWidth);
	expect(await overflows()).toBe(true);
	await pre.focus();
	await page.keyboard.press('ArrowRight');
	await expect.poll(() => pre.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0);
	await block.getByRole('button', { name: 'Wrap' }).click();
	expect(await overflows()).toBe(false);
});

test('the tint of a line covers the whole scrolled width', async ({ page }) => {
	const [line, scroll] = await page
		.getByTestId('wrap')
		.locator('pre')
		.evaluate((pre) => [pre.querySelector('.line')?.clientWidth, pre.scrollWidth]);
	expect(line).toBe(scroll);
});

test('numbering plain code does not move it down', async ({ page }) => {
	const height = (block: string) =>
		page
			.getByTestId(block)
			.locator('pre')
			.evaluate((pre) => {
				const style = getComputedStyle(pre.firstElementChild as Element);
				return pre.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
			});
	// One line of plain text, and one numbered line.
	expect(await height('floating')).toBeCloseTo(await height('wrap'), 0);
});

test('streaming adds to the same text node', async ({ page }) => {
	const block = page.getByTestId('stream');
	const code = block.locator('code');
	const node = await code.evaluateHandle((element) =>
		[...element.childNodes].find((child) => child.nodeType === Node.TEXT_NODE)
	);
	await block.getByRole('button', { name: 'Add' }).click();
	await expect(code).toHaveText('const a = 1;\nconst b = 2;');
	expect(await node.evaluate((text) => text?.textContent)).toBe('const a = 1;\nconst b = 2;');
});

test('code reads left to right on a right-to-left page', async ({ page }) => {
	const block = page.getByTestId('rtl');
	await expect(block.locator('pre')).toHaveCSS('direction', 'ltr');
	await expect(block.locator('.header')).toHaveCSS('direction', 'rtl');
});
