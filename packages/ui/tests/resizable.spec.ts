import { expect, test, type Locator, type Page } from '@playwright/test';

test.beforeEach(async ({ page }) => {
	await page.goto('/resizable');
});

const group = (page: Page, id: string) => page.getByTestId(id);
const handle = (page: Page, id: string, name: string) =>
	group(page, id).getByRole('separator', { name, exact: true });

/** The size of each element along one side, to the nearest pixel. */
const sizes = (page: Page, side: 'width' | 'height', ...ids: string[]) =>
	page.evaluate(
		([side, ids]) =>
			ids.map((id) => Math.round(document.getElementById(id)!.getBoundingClientRect()[side])),
		[side, ids] as const
	);
const expectSizes = (page: Page, side: 'width' | 'height', expected: Record<string, number>) =>
	expect
		.poll(async () => {
			const found = await sizes(page, side, ...Object.keys(expected));
			return found.every((size, index) => Math.abs(size - Object.values(expected)[index]!) <= 1)
				? 'as expected'
				: found;
		})
		.toBe('as expected');

async function hydrated(handle: Locator) {
	await expect(handle).toHaveAttribute('aria-valuenow');
	await handle.scrollIntoViewIfNeeded();
}

/** Presses on the handle and moves the pointer. The button stays down. */
async function drag(page: Page, handle: Locator, by: { x?: number; y?: number }) {
	await hydrated(handle);
	const box = (await handle.boundingBox())!;
	// Not the middle, which a grip may cover.
	const x = box.x + (box.width > 20 ? 10 : box.width / 2);
	const y = box.y + (box.height > 20 ? 10 : box.height / 2);
	await page.mouse.move(x, y);
	await page.mouse.down();
	await page.mouse.move(x + (by.x ?? 0), y + (by.y ?? 0), { steps: 5 });
	return { x, y };
}

test('a handle says what it is, what it controls and where it is', async ({ page }) => {
	const files = handle(page, 'sidebar', 'Files');
	await expect(files).toHaveAttribute('aria-valuenow', '25');
	await expect(files).toHaveAttribute('aria-valuemin', '0');
	await expect(files).toHaveAttribute('aria-valuemax', '50');
	await expect(files).toHaveAttribute('aria-controls', 'files');
	await expect(files).toHaveAttribute('aria-orientation', 'vertical');
	await expect(handle(page, 'vertical', 'Header')).toHaveAttribute('aria-orientation', 'horizontal');
});

test('dragging over an iframe works, and reports during and after', async ({ page }) => {
	const files = handle(page, 'sidebar', 'Files');
	await drag(page, files, { x: 100 });
	await expectSizes(page, 'width', { files: 300, editor: 500 });
	await expect(files).toHaveAttribute('aria-valuenow', '37');
	await expect(page.getByTestId('changes')).not.toHaveText('0');
	await expect(page.getByTestId('commits')).toHaveText('[]');
	await page.mouse.up();
	await expect(page.getByTestId('commits')).toHaveText('[{"size":"300px","collapsed":false}]');

	// Released, so the pointer no longer moves it.
	await page.mouse.move(0, 0);
	await expectSizes(page, 'width', { files: 300 });
});

test('a click without a move changes nothing', async ({ page }) => {
	await drag(page, handle(page, 'sidebar', 'Files'), {});
	await page.mouse.up();
	await expect(page.getByTestId('changes')).toHaveText('0');
	await expect(page.getByTestId('commits')).toHaveText('[]');
});

test('stops at the maximum, and at the minimum before it collapses', async ({ page }) => {
	const { x, y } = await drag(page, handle(page, 'sidebar', 'Files'), { x: 500 });
	await expectSizes(page, 'width', { files: 400 });
	await page.mouse.move(x - 120, y);
	await expectSizes(page, 'width', { files: 120 });
	await page.mouse.move(x - 160, y);
	await expectSizes(page, 'width', { files: 0, editor: 800 });
	await page.mouse.up();

	// What cannot be seen is out of reach too.
	await expect(page.locator('#files')).toHaveJSProperty('inert', true);
	await expect(page.getByTestId('commits')).toHaveText('[{"size":"200px","collapsed":true}]');
	await page.getByRole('button', { name: 'Toggle files' }).click();
	await expectSizes(page, 'width', { files: 200, editor: 600 });
	await expect(page.locator('#files')).toHaveJSProperty('inert', false);
});

test('a push reaches the next panel, which comes back with the handle', async ({ page }) => {
	const { x, y } = await drag(page, handle(page, 'three', 'A'), { x: 280 });
	await expectSizes(page, 'width', { a: 480, b: 160, c: 160 });
	await page.mouse.move(x + 100, y);
	await expectSizes(page, 'width', { a: 300, b: 300, c: 200 });
	await page.mouse.up();
});

test('dragging selects no text', async ({ page }) => {
	await drag(page, handle(page, 'three', 'B'), { x: -200, y: 60 });
	await page.mouse.up();
	expect(await page.evaluate(() => getSelection()?.toString())).toBe('');
	// Focused without a ring, as a click on any control does.
	await expect(handle(page, 'three', 'B')).toBeFocused();
	await expect(handle(page, 'three', 'B')).toHaveCSS('outline-style', 'none');
});

test('works from top to bottom', async ({ page }) => {
	const header = handle(page, 'vertical', 'Header');
	await drag(page, header, { y: 75 });
	await page.mouse.up();
	await expectSizes(page, 'height', { top: 150, bottom: 150 });
	await header.focus();
	await page.keyboard.press('ArrowRight');
	await expectSizes(page, 'height', { top: 150 });
	await page.keyboard.press('ArrowUp');
	await expectSizes(page, 'height', { top: 135, bottom: 165 });
	await page.keyboard.press('ArrowDown');
	await expectSizes(page, 'height', { top: 150, bottom: 150 });
});

test('follows the pointer and the arrows from right to left', async ({ page }) => {
	const first = handle(page, 'rtl', 'واحد');
	await drag(page, first, { x: -100 });
	await page.mouse.up();
	await expectSizes(page, 'width', { first: 300, second: 100 });
	await first.focus();
	await page.keyboard.press('ArrowRight');
	await expectSizes(page, 'width', { first: 280, second: 120 });
	await page.keyboard.press('ArrowLeft');
	await expectSizes(page, 'width', { first: 300, second: 100 });
});

test('Home, End, arrows and Enter', async ({ page }) => {
	const files = handle(page, 'sidebar', 'Files');
	await hydrated(files);
	await files.focus();
	await page.keyboard.press('ArrowRight');
	await expectSizes(page, 'width', { files: 240 });
	await page.keyboard.press('Enter');
	await expectSizes(page, 'width', { files: 0 });
	await expect(files).toHaveAttribute('aria-valuenow', '0');
	await page.keyboard.press('Enter');
	await expectSizes(page, 'width', { files: 240, editor: 560 });
	await page.keyboard.press('End');
	await expectSizes(page, 'width', { files: 400 });
	await page.keyboard.press('Home');
	await expectSizes(page, 'width', { files: 0 });
	// One step is 40, but nothing under 120 is allowed.
	await page.keyboard.press('ArrowRight');
	await expectSizes(page, 'width', { files: 120 });
	await expect(files).toBeFocused();
});

test('Enter gives the room to the neighbour, and takes it back', async ({ page }) => {
	const a = handle(page, 'three', 'A');
	await hydrated(a);
	await a.focus();
	await page.keyboard.press('Enter');
	await expectSizes(page, 'width', { a: 40, b: 560, c: 200 });
	// Still visible, so still in use.
	await expect(page.locator('#a')).toHaveJSProperty('inert', false);
	await page.keyboard.press('Enter');
	await expectSizes(page, 'width', { a: 200, b: 400, c: 200 });
});

test('Enter does nothing between panels that cannot collapse', async ({ page }) => {
	const b = handle(page, 'three', 'B');
	await hydrated(b);
	await b.focus();
	await page.keyboard.press('Enter');
	await expectSizes(page, 'width', { a: 200, b: 400, c: 200 });
});

test('a double click puts the handle back', async ({ page }) => {
	const a = handle(page, 'three', 'A');
	await drag(page, a, { x: 280 });
	await page.mouse.up();
	await expectSizes(page, 'width', { a: 480 });
	await a.dblclick({ position: { x: 0, y: 10 } });
	await expectSizes(page, 'width', { a: 200 });
});

test('a saved layout comes back, and Enter opens the panel after the handle', async ({ page }) => {
	const main = handle(page, 'saved', 'Main');
	await hydrated(main);
	await expectSizes(page, 'width', { main: 800, details: 0 });
	await main.focus();
	await page.keyboard.press('Enter');
	await expectSizes(page, 'width', { main: 550, details: 250 });
	await main.dblclick();
	await expectSizes(page, 'width', { main: 600, details: 200 });
});

test('in a group that changes size, px stays and % shares the rest', async ({ page }) => {
	const files = handle(page, 'sidebar', 'Files');
	await hydrated(files);
	await page.getByRole('button', { name: 'Change width' }).click();
	await expectSizes(page, 'width', { files: 200, editor: 300 });
	await expect(files).toHaveAttribute('aria-valuenow', '40');
});

test('panels that come and go share the room again', async ({ page }) => {
	const a = handle(page, 'three', 'A');
	await hydrated(a);
	const toggle = page.getByRole('button', { name: 'Toggle C' });
	await toggle.click();
	await expectSizes(page, 'width', { a: 267, b: 534 });
	await drag(page, a, { x: 100 });
	await page.mouse.up();
	await expectSizes(page, 'width', { a: 367, b: 434 });
	await toggle.click();
	await expect(handle(page, 'three', 'B')).toHaveAttribute('aria-controls', 'b');
});

test('a nested handle moves only its own group', async ({ page }) => {
	const outer = handle(page, 'nested', 'One');
	const inner = handle(page, 'nested', 'Two');
	await drag(page, inner, { y: 40 });
	await page.mouse.up();
	await expect(inner).toHaveAttribute('aria-valuenow', '43');
	await expect(outer).toHaveAttribute('aria-valuenow', '50');
	await outer.focus();
	await page.keyboard.press('ArrowRight');
	await expect(outer).toHaveAttribute('aria-valuenow', '55');
	await expect(inner).toHaveAttribute('aria-valuenow', '43');
});

test('a pointer has more to hit than the line', async ({ page }) => {
	const files = handle(page, 'sidebar', 'Files');
	await hydrated(files);
	const box = (await files.boundingBox())!;
	await page.mouse.move(box.x + 4, box.y + 20);
	await page.mouse.down();
	await page.mouse.move(box.x + 54, box.y + 20);
	await page.mouse.up();
	await expectSizes(page, 'width', { files: 250 });
});

test.describe('without JavaScript', () => {
	test.use({ javaScriptEnabled: false });
	test('the server HTML already has the layout', async ({ page }) => {
		const width = async (id: string) => (await page.locator(`#${id}`).boundingBox())!.width;
		expect(await width('files')).toBeCloseTo(200, 0);
		expect(await width('editor')).toBeCloseTo(600, 0);
		expect(await width('a')).toBeCloseTo(200, 0);
		expect(await width('b')).toBeCloseTo(400, 0);
		expect(await width('main')).toBeCloseTo(800, 0);
		expect((await page.locator('#top').boundingBox())!.height).toBeCloseTo(75, 0);
	});
});
