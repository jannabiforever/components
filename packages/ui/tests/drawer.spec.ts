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
	await page.goto('/drawer', { waitUntil: 'networkidle' });
});

for (const side of ['bottom', 'top', 'left', 'right'] as const) {
	test(`${side}: sits at its edge, and gives a typed result`, async ({ page }) => {
		await open(page, side);
		const drawer = page.getByRole('dialog', { name: 'Move goal' });
		await expect(drawer).toHaveAccessibleDescription('Set your daily activity goal.');
		const { width, height } = page.viewportSize()!;
		const box = (await drawer.boundingBox())!;
		const edge = {
			bottom: { x: 0, width, end: box.y + box.height, at: height },
			top: { x: 0, width, end: box.y, at: 0 },
			left: { x: 0, width: 384, end: box.height, at: height },
			right: { x: width - 384, width: 384, end: box.height, at: height }
		}[side];
		expect(box).toMatchObject({ x: edge.x, width: edge.width });
		expect(edge.end).toBeCloseTo(edge.at, 0);
		await expect(page.getByRole('button', { name: 'Less' })).toBeFocused();
		await page.getByRole('button', { name: 'More' }).click();
		await page.getByRole('button', { name: 'Submit' }).click();
		await expect(page.locator('output')).toHaveText('Goal: 360');
		await expect(drawer).toHaveCount(0);
	});
}

test('dragging the handle closes it, and leaves without a jump', async ({ page }) => {
	await open(page, 'bottom');
	const drawer = page.locator('dialog');
	const handle = (await page.getByRole('button', { name: 'Close' }).boundingBox())!;
	const [x, y] = [handle.x + handle.width / 2, handle.y + 10];
	await page.mouse.move(x, y);
	await page.mouse.down();
	await page.mouse.move(x, y + 200, { steps: 5 });
	await expect(drawer).toHaveCSS('transition-property', 'none');
	const from = (await drawer.boundingBox())!.y;
	const path = drawer.evaluate(
		(dialog: HTMLDialogElement) =>
			new Promise<number[]>((resolve) => {
				const seen: number[] = [];
				const watch = () => {
					if (!dialog.isConnected) return resolve(seen);
					if (!dialog.open && dialog.checkVisibility()) seen.push(dialog.getBoundingClientRect().y);
					requestAnimationFrame(watch);
				};
				watch();
			})
	);
	await page.mouse.up();
	const seen = await path;
	expect(seen.length).toBeGreaterThan(2);
	expect(Math.min(...seen)).toBeGreaterThanOrEqual(from - 1);
	await expect(drawer).toHaveCount(0);
});

test('a long list snaps, and scrolls inside the drawer', async ({ page }) => {
	await open(page, 'Snap points');
	const drawer = page.getByRole('dialog', { name: 'Places' });
	const { height } = page.viewportSize()!;
	expect((await drawer.boundingBox())!.y).toBeCloseTo(height * 0.6, 0);
	await page.getByRole('button', { name: 'Resize' }).click();
	await settled(page);
	expect((await drawer.boundingBox())!.y).toBeCloseTo(96, 0);
	await page.getByText('Place 40').scrollIntoViewIfNeeded();
	await expect(page.getByText('Place 40')).toBeInViewport();
	await expect(page.getByRole('heading', { name: 'Places' })).toBeInViewport();
});

test('one handle shows as a dialog or a drawer', async ({ page }) => {
	await open(page, 'Dialog or drawer');
	await expect(page.locator('dialog:not([data-drawer])')).toContainText('Jungin');
	await page.keyboard.press('Escape');
	await page.setViewportSize({ width: 375, height: 700 });
	await open(page, 'Dialog or drawer');
	await expect(page.locator('dialog[data-drawer]')).toContainText('Jungin');
});

test('reduced motion removes it at once', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.getByRole('button', { name: 'bottom', exact: true }).click();
	await page.keyboard.press('Escape');
	await expect(page.locator('dialog')).toHaveCount(0, { timeout: 150 });
});
