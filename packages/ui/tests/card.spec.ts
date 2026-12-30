import { expect, test, type Locator } from '@playwright/test';

const box = async (locator: Locator) => (await locator.boundingBox())!;

test.beforeEach(({ page }) => page.goto('/card'));

test('the title is a heading at the stated level, or not a heading', async ({ page }) => {
	await expect(
		page.getByTestId('default').getByRole('heading', { level: 2, name: 'Log in to your account' })
	).toBeVisible();
	await expect(page.getByTestId('small').getByText('Scheduled reports')).toBeVisible();
	await expect(page.getByTestId('small').getByRole('heading')).toHaveCount(0);
});

test('the action sits at the end of the title row, in both directions', async ({ page }) => {
	for (const [id, name] of [
		['default', 'Sign up'],
		['rtl', 'إنشاء حساب']
	] as const) {
		const card = page.getByTestId(id);
		const title = await box(card.getByRole('heading'));
		const action = await box(card.getByRole('link', { name }));
		expect(Math.abs(action.y - title.y)).toBeLessThan(4);
		if (id === 'rtl') expect(action.x + action.width).toBeLessThanOrEqual(title.x);
		else expect(action.x).toBeGreaterThanOrEqual(title.x + title.width);
	}
});

test('flush content reaches the card edges', async ({ page }) => {
	const card = await box(page.getByTestId('flush'));
	const list = await box(page.getByTestId('flush').getByRole('list'));
	expect(list.x).toBeCloseTo(card.x + 1, 0);
	expect(list.width).toBeCloseTo(card.width - 2, 0);
});

test('a first image touches the top and side edges', async ({ page }) => {
	const card = await box(page.getByTestId('image'));
	const image = await box(page.getByRole('img', { name: 'Hills at noon' }));
	expect(image.x).toBeCloseTo(card.x + 1, 0);
	expect(image.y).toBeCloseTo(card.y + 1, 0);
	expect(image.width).toBeCloseTo(card.width - 2, 0);
});

test('the small size has less padding', async ({ page }) => {
	const padding = (id: string) =>
		page.getByTestId(id).evaluate((card) => parseFloat(getComputedStyle(card).paddingTop));
	expect(await padding('small')).toBeLessThan(await padding('default'));
});
