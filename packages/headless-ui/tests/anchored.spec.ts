import { expect, test, type Page } from '@playwright/test';
import { place, type PlaceInput } from '../src/lib/anchored/place.js';

test.describe('the rules', () => {
	const base: PlaceInput = {
		anchor: { x: 300, y: 300, width: 100, height: 40 },
		floating: { width: 200, height: 100 },
		viewport: { width: 800, height: 600 },
		side: 'bottom',
		align: 'center',
		gap: 4,
		margin: 8,
		rtl: false
	};
	const at = (changes: Partial<PlaceInput>) => place({ ...base, ...changes });

	test('each side', () => {
		expect(at({})).toMatchObject({ x: 250, y: 344, side: 'bottom' });
		expect(at({ side: 'top' })).toMatchObject({ x: 250, y: 196, side: 'top' });
		expect(at({ side: 'right' })).toMatchObject({ x: 404, y: 270, side: 'right' });
		expect(at({ side: 'left' })).toMatchObject({ x: 96, y: 270, side: 'left' });
	});
	test('start and end follow the reading direction', () => {
		expect(at({ align: 'start' }).x).toBe(300);
		expect(at({ align: 'end' }).x).toBe(200);
		expect(at({ align: 'start', rtl: true }).x).toBe(200);
		expect(at({ align: 'end', rtl: true }).x).toBe(300);
		expect(at({ side: 'right', align: 'start', rtl: true }).y).toBe(300);
	});
	test('uses the opposite side only if that has more room', () => {
		const low = { ...base.anchor, y: 520 };
		expect(at({ anchor: low })).toMatchObject({ side: 'top', y: 416 });
		// Too tall for either side, and there is more room below.
		const tall = { width: 200, height: 900 };
		const result = at({ floating: tall, anchor: { ...base.anchor, y: 200 }, side: 'top' });
		expect(result).toMatchObject({ side: 'bottom', available: { height: 348 } });
	});
	test('slides along the edge to stay in view, showing its start if it is too large', () => {
		expect(at({ anchor: { ...base.anchor, x: 0 } }).x).toBe(8);
		expect(at({ anchor: { ...base.anchor, x: 700 } }).x).toBe(592);
		expect(at({ floating: { width: 2000, height: 100 } }).x).toBe(8);
	});
});

const boxes = async (page: Page) => {
	const panel = await page.getByTestId('panel').boundingBox();
	const anchor = await page.getByRole('button').boundingBox();
	if (!panel || !anchor) throw new Error('not visible');
	return { panel, anchor, distance: panel.y - (anchor.y + anchor.height) };
};

test('follows the anchor when it moves or the page scrolls', async ({ page }) => {
	await page.goto('/anchored', { waitUntil: 'networkidle' });
	await expect.poll(async () => (await boxes(page)).distance).toBeCloseTo(4, 0);
	const before = (await boxes(page)).panel.y;
	await page.getByRole('button').click();
	await expect.poll(async () => (await boxes(page)).panel.y).toBeCloseTo(before + 30, 0);
	await page.evaluate(() => scrollTo(0, 100));
	await expect.poll(async () => (await boxes(page)).panel.y).toBeCloseTo(before - 70, 0);
	expect((await boxes(page)).distance).toBeCloseTo(4, 0);
});

test('tells the CSS where it went', async ({ page }) => {
	await page.goto('/anchored?y=650&align=start', { waitUntil: 'networkidle' });
	const panel = page.getByTestId('panel');
	await expect(panel).toHaveAttribute('data-side', 'top');
	await expect(panel).toHaveAttribute('data-align', 'start');
	const width = await panel.evaluate((node) => node.style.getPropertyValue('--_anchor-width'));
	expect(width).toBe('100px');
});
