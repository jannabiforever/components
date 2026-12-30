import { expect, test, type Locator } from '@playwright/test';

async function size(box: Locator) {
	const rect = await box.boundingBox();
	if (!rect) throw new Error('not visible');
	return rect;
}

test.beforeEach(async ({ page }) => {
	await page.goto('/aspect-ratio');
	await page.locator('html[data-hydrated]').waitFor();
});

for (const [name, ratio] of [
	['landscape', 16 / 9],
	['square', 1],
	['portrait', 9 / 16]
] as const) {
	test(`${name} keeps its ratio and the image fills it`, async ({ page }) => {
		const box = page.getByTestId(name);
		const { width, height } = await size(box);
		expect(width / height).toBeCloseTo(ratio, 1);

		const image = await size(box.getByRole('img'));
		expect(image.width).toBeCloseTo(width, 0);
		expect(image.height).toBeCloseTo(height, 0);
	});
}

test('follows a changed ratio', async ({ page }) => {
	await page.getByRole('slider').fill('0.5');
	await expect
		.poll(async () => {
			const { width, height } = await size(page.getByTestId('changing'));
			return width / height;
		})
		.toBeCloseTo(0.5, 2);
});

test('taller content does not grow the box', async ({ page }) => {
	const { width, height } = await size(page.getByTestId('tall'));
	expect(width / height).toBeCloseTo(2, 1);
});

test('a stretching flex row does not change the ratio', async ({ page }) => {
	const { width, height } = await size(page.getByTestId('stretched'));
	expect(width / height).toBeCloseTo(2, 1);
});
