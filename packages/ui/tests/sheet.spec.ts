import { expect, test, type Page } from '@playwright/test';

const settled = (page: Page) =>
	expect
		.poll(() => page.evaluate(() => document.getAnimations().length), { intervals: [20] })
		.toBe(0);
const open = async (page: Page, name: string) => {
	await page.getByRole('button', { name, exact: true }).click();
	await settled(page);
};

test.beforeEach(async ({ page }) => {
	await page.goto('/sheet', { waitUntil: 'networkidle' });
});

for (const side of ['top', 'right', 'bottom', 'left'] as const) {
	test(`${side}: sits at its edge, and gives a typed result`, async ({ page }) => {
		await open(page, side);
		const sheet = page.getByRole('dialog', { name: 'Edit profile of Jungin' });
		await expect(sheet).toHaveAccessibleDescription(/Make changes here/);
		const { width, height } = page.viewportSize()!;
		const box = (await sheet.boundingBox())!;
		if (side === 'left' || side === 'right') {
			expect(box).toEqual({ x: side === 'left' ? 0 : width - 384, y: 0, width: 384, height });
		} else {
			expect(box).toMatchObject({ x: 0, width });
			expect(box.height).toBeLessThan(height / 2);
			expect(side === 'top' ? box.y : box.y + box.height).toBeCloseTo(
				side === 'top' ? 0 : height,
				0
			);
		}
		await expect(page.getByLabel('Name')).toBeFocused();
		await page.getByLabel('Name').fill('Ada');
		await page.getByRole('button', { name: 'Save changes' }).click();
		await expect(page.locator('output')).toHaveText('Ada');
		await expect(sheet).toHaveCount(0);
	});
}

test('it slides out instead of vanishing', async ({ page }) => {
	// Slower than usual, so that a busy computer still sees it halfway.
	await page.addStyleTag({ content: ':root { --ui-duration-slow: 1s }' });
	await open(page, 'right');
	const leaving = await page.evaluate(async () => {
		const sheet = document.querySelector('dialog')!;
		const before = sheet.getBoundingClientRect().x;
		sheet.querySelector<HTMLElement>('[aria-label="Close"]')!.click();
		// Until a frame shows it moving. A fixed time can pass on a busy computer before the first one.
		const moved = () => sheet.getBoundingClientRect().x - before;
		const deadline = performance.now() + 5000;
		do await new Promise(requestAnimationFrame);
		while (sheet.isConnected && moved() === 0 && performance.now() < deadline);
		return { open: sheet.open, seen: sheet.checkVisibility(), moved: moved() };
	});
	expect(leaving).toMatchObject({ open: false, seen: true });
	expect(leaving.moved).toBeGreaterThan(0);
	expect(leaving.moved).toBeLessThan(384);
	await expect(page.locator('dialog')).toHaveCount(0);
});

test('a click outside closes by default, and stays when asked to', async ({ page }) => {
	await open(page, 'right');
	await page.mouse.click(20, 20);
	await expect(page.locator('dialog')).toHaveCount(0);
	await open(page, 'Long content');
	await page.mouse.click(20, 20);
	await page.waitForTimeout(100);
	await expect(page.locator('dialog[open]')).toHaveCount(1);
});

test('long content scrolls between the header and the footer', async ({ page }) => {
	await open(page, 'Long content');
	const sheet = page.getByRole('dialog', { name: 'Terms' });
	expect((await sheet.boundingBox())!.width).toBe(512);
	await page.getByText('Paragraph 40').scrollIntoViewIfNeeded();
	await expect(page.getByText('Paragraph 40')).toBeInViewport();
	await expect(page.getByRole('heading', { name: 'Terms' })).toBeInViewport();
	await expect(page.getByRole('button', { name: 'Done' })).toBeInViewport();
});

test('the title does not run under the close button', async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 600 });
	await open(page, 'right');
	const title = (await page.getByRole('heading', { name: /Edit profile/ }).boundingBox())!;
	const close = (await page.getByRole('button', { name: 'Close' }).boundingBox())!;
	expect(title.x + title.width).toBeLessThanOrEqual(close.x);
});

test('reduced motion removes it at once', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.getByRole('button', { name: 'right', exact: true }).click();
	await page.keyboard.press('Escape');
	await expect(page.locator('dialog')).toHaveCount(0, { timeout: 150 });
});
