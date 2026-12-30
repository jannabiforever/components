import { expect, test, type Page } from '@playwright/test';

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const tooltip = (page: Page, text: string) => page.locator('[role=tooltip]', { hasText: text });

test.beforeEach(async ({ page }) => {
	await page.goto('/tooltip', { waitUntil: 'networkidle' });
});

test('shows above an icon button, and leaves its name alone', async ({ page }) => {
	await expect(button(page, 'Add')).toHaveAccessibleDescription('Add to library');
	await button(page, 'Add').hover();
	await expect(tooltip(page, 'Add to library')).toBeVisible();
	const gap = async () => {
		const from = await button(page, 'Add').boundingBox();
		const to = await tooltip(page, 'Add to library').boundingBox();
		return Math.round(from!.y - (to!.y + to!.height));
	};
	await expect.poll(gap).toBe(4);
	await page.mouse.move(700, 600);
	await expect(tooltip(page, 'Add to library')).toBeHidden();
});

test('every tooltip shares one turn, without a provider', async ({ page }) => {
	await button(page, 'Add').hover();
	await expect(tooltip(page, 'Add to library')).toBeVisible();
	// The time of the event itself, so that a slow machine changes nothing.
	const shown = await button(page, 'Search').evaluate(async (node) => {
		node.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }));
		await new Promise(requestAnimationFrame);
		return [...document.querySelectorAll('[role=tooltip]:popover-open')].map((el) => el.id);
	});
	expect(shown).toEqual([await tooltip(page, 'Search').getAttribute('id')]);
});

test('explains a disabled button to the keyboard', async ({ page, browserName }) => {
	const tab = browserName === 'webkit' ? 'Alt+Tab' : 'Tab';
	await button(page, 'Search').focus();
	await page.keyboard.press(tab);
	await expect(button(page, 'Remove')).toBeFocused();
	await expect(tooltip(page, 'Nothing is selected')).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(tooltip(page, 'Nothing is selected')).toBeHidden();
	await expect(button(page, 'Remove')).toBeFocused();
});

test('wraps and stays inside a small screen', async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 400 });
	await button(page, 'Long').hover();
	const popup = tooltip(page, 'A tooltip that has more');
	await expect(popup).toBeVisible();
	const box = (await popup.boundingBox())!;
	expect(box.x).toBeGreaterThanOrEqual(8);
	expect(box.x + box.width).toBeLessThanOrEqual(312);
	expect(box.height).toBeGreaterThan(40);
});
