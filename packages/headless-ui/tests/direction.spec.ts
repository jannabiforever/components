import { expect, test, type Page } from '@playwright/test';

const shown = (page: Page, name: string) => page.getByLabel(name, { exact: true });

async function sideOfLeftArrow(page: Page, name: string) {
	await page.getByRole('button', { name: `${name} arrows` }).press('ArrowLeft');
	return shown(page, `${name} side`);
}

test('the server already knows the direction', async ({ request }) => {
	const html = await (await request.get('/direction')).text();
	expect(html).toMatch(/<div dir="rtl"[^>]*display: ?contents/);
	expect(html).toMatch(/<output aria-label="Provided">rtl</);
	expect(html).toMatch(/<output aria-label="Outside">ltr</);
});

test.describe('in the browser', () => {
	test.beforeEach(({ page }) => page.goto('/direction', { waitUntil: 'networkidle' }));

	test('the nearest provider wins, and ltr applies without one', async ({ page }) => {
		await expect(shown(page, 'Outside')).toHaveText('ltr');
		await expect(shown(page, 'Provided')).toHaveText('rtl');
		await expect(shown(page, 'Nested')).toHaveText('ltr');
	});

	test('a change reaches components and the browser together', async ({ page }) => {
		await expect(await sideOfLeftArrow(page, 'Provided')).toHaveText('end');
		await page.getByRole('button', { name: 'Switch' }).click();
		await expect(shown(page, 'Provided')).toHaveText('ltr');
		await expect(await sideOfLeftArrow(page, 'Provided')).toHaveText('start');
	});

	test('a nested provider turns the arrow keys back', async ({ page }) => {
		await expect(await sideOfLeftArrow(page, 'Nested')).toHaveText('start');
	});

	test('a modal dialog keeps the direction of where it is written', async ({ page }) => {
		await page.getByRole('button', { name: 'Open dialog' }).click();
		await expect(shown(page, 'Dialog')).toHaveText('rtl');
		await expect(await sideOfLeftArrow(page, 'Dialog')).toHaveText('end');
	});

	test('a dir attribute of your own is seen by directionOf only', async ({ page }) => {
		await expect(shown(page, 'Own dir')).toHaveText('ltr');
		await expect(await sideOfLeftArrow(page, 'Own dir')).toHaveText('end');
	});

	test('directionOf resolves dir="auto" from the text', async ({ page }) => {
		await page.getByRole('button', { name: 'مرحبا' }).click();
		await expect(shown(page, 'Auto')).toHaveText('rtl');
	});
});
