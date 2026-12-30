import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
	await page.goto('/popover');
	await page.locator('html[data-hydrated]').waitFor();
});

test('opens next to its trigger and closes', async ({ page }) => {
	const trigger = page.getByRole('button', { name: 'Size' });
	const popover = page.getByRole('dialog', { name: 'Size' });
	await expect(popover).toBeHidden();
	await trigger.click();
	await expect(popover).toHaveAccessibleDescription('How large the picture is.');
	// Its opening animation moves it.
	const distance = async () => {
		const [from, to] = [await trigger.boundingBox(), await popover.boundingBox()];
		return [to!.x - from!.x, to!.y - (from!.y + from!.height)].map(Math.round);
	};
	await expect.poll(distance).toEqual([0, 4]);
	await page.getByRole('button', { name: 'Done' }).click();
	await expect(popover).toBeHidden();
	await expect(trigger).toBeFocused();
});

test('stays inside a small screen and scrolls', async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 300 });
	await page.getByRole('button', { name: 'Terms' }).click();
	const popover = page.getByRole('dialog', { name: 'Terms' });
	const fits = async () => {
		const box = await popover.boundingBox();
		return !!box && box.x >= 0 && box.y >= 0 && box.x + box.width <= 320 && box.y + box.height <= 300;
	};
	await expect.poll(fits).toBe(true);
	expect(await popover.evaluate((node) => node.scrollHeight > node.clientHeight)).toBe(true);
	await page.getByRole('button', { name: 'Agree' }).click();
	await expect(popover).toBeHidden();
});
