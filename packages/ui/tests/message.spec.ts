import { expect, test, type Locator } from '@playwright/test';

test.beforeEach(async ({ page }) => {
	await page.goto('/message');
	await page.waitForLoadState('networkidle');
});

/** Edges as start and end, so that one test covers both writing directions. */
async function edges(locator: Locator) {
	return locator.evaluate((element) => {
		const { left, right, top, bottom } = element.getBoundingClientRect();
		const rtl = getComputedStyle(element).direction === 'rtl';
		return { start: rtl ? -right : left, end: rtl ? -left : right, top, bottom };
	});
}

for (const dir of ['ltr', 'rtl'] as const) {
	test(`avatar, bubble and footer sit on the message's side in ${dir}`, async ({ page }) => {
		await page.locator('html').evaluate((el, value) => el.setAttribute('dir', value), dir);
		const messages = page.getByTestId('conversation').locator('[data-message]');
		for (const [index, side] of (['start', 'end'] as const).entries()) {
			const message = messages.nth(index);
			const outer = await edges(message);
			const face = await edges(message.locator('.face'));
			const bubble = await edges(message.locator('[data-variant]'));
			expect(face[side]).toBeCloseTo(outer[side], 0);
			if (side === 'start') expect(bubble.start).toBeCloseTo(face.end + 8, 0);
			else expect(bubble.end).toBeCloseTo(face.start - 8, 0);
		}
	});
}

test('the avatar is level with the bubble, not with the footer', async ({ page }) => {
	const message = page.getByTestId('conversation').locator('[data-message]').first();
	const face = await edges(message.locator('.face'));
	const bubble = await edges(message.locator('[data-variant]'));
	const footer = await edges(message.getByText('10:02'));
	expect(face.bottom).toBeCloseTo(bubble.bottom, 0);
	expect(footer.top).toBeGreaterThanOrEqual(face.bottom);
});

test('messages in a group stay in one column, and follow the group to the other side', async ({
	page
}) => {
	const section = page.getByTestId('group');
	const bubbles = section.locator('[data-variant]');
	await expect(bubbles).toHaveCount(4);
	for (const side of ['end', 'start'] as const) {
		const face = await edges(section.locator('.face'));
		for (const bubble of await bubbles.all()) {
			await expect(bubble).toHaveAttribute('data-align', side);
			const edge = (await edges(bubble))[side];
			expect(edge).toBeCloseTo(side === 'end' ? face.start - 8 : face.end + 8, 0);
		}
		await section.getByRole('button', { name: 'Switch side' }).click();
	}
});

test('a bubble group in a message does not squeeze its bubbles', async ({ page }) => {
	const bubble = page.getByTestId('group').locator('[data-variant]', { hasText: 'Two bubbles' });
	// One line of text plus padding.
	expect((await bubble.boundingBox())?.height).toBeLessThan(45);
});

test('a message without an avatar starts at the edge, in line with its header and actions', async ({
	page
}) => {
	const message = page.getByTestId('actions').locator('[data-message]');
	const { start } = await edges(message);
	expect((await edges(message.locator('[data-variant]'))).start).toBeCloseTo(start, 0);
	expect((await edges(message.getByRole('button', { name: 'Copy' }))).start).toBeCloseTo(start, 0);
	await message.getByRole('button', { name: 'Copy' }).click();
	await expect(message.getByRole('button', { name: 'Copied' })).toBeVisible();
});

test('nothing overflows on a narrow screen', async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 800 });
	expect(
		await page.locator('html').evaluate((element) => element.scrollWidth - element.clientWidth)
	).toBe(0);
});
