import { expect, test, type Page, type Route } from '@playwright/test';

// No width or height, which is the hardest kind of image to tell from a broken one.
const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1"><rect width="1" height="1"/></svg>';
const serve = (route: Route) => route.fulfill({ contentType: 'image/svg+xml', body: svg });
const missing = (route: Route) => route.fulfill({ status: 404, body: '' });

const avatar = (page: Page) => page.getByTestId('avatar');
const fallback = (page: Page) => avatar(page).getByText('AL');
const press = (page: Page, name: string) => page.getByRole('button', { name, exact: true }).click();

async function open(page: Page, first: (route: Route) => unknown = serve) {
	await page.route('**/avatar-test/a.svg', first);
	await page.route('**/avatar-test/b.svg', serve);
	await page.route('**/avatar-test/missing.svg', missing);
	await page.goto('/avatar/loading', { waitUntil: 'networkidle' });
}

test('the image replaces the fallback once it loads', async ({ page }) => {
	await open(page);
	await expect(avatar(page)).toHaveAttribute('data-load', 'loaded');
	await expect(fallback(page)).toHaveCount(0);
});

test('the fallback stays if the image fails', async ({ page }) => {
	await open(page, missing);
	await expect(avatar(page)).toHaveAttribute('data-load', 'failed');
	await expect(fallback(page)).toBeVisible();
});

for (const [end, first] of [
	['loaded', serve],
	['failed', missing]
] as const) {
	test(`an image that ${end} before hydration is noticed`, async ({ page }) => {
		// Hold the scripts until the image is done, so that its event has no listener.
		let release = () => {};
		const imageDone = new Promise<void>((resolve) => (release = resolve));
		await page.route('**/*', async (route) => {
			if (route.request().resourceType() === 'script') await imageDone;
			await route.fallback();
		});
		await page.route('**/avatar-test/a.svg', first);
		await page.goto('/avatar/loading', { waitUntil: 'commit' });
		await page.waitForFunction(() => document.querySelector('img')?.complete);
		await expect(avatar(page)).toHaveAttribute('data-load', 'loading');
		await page.waitForTimeout(100);
		release();
		await expect(avatar(page)).toHaveAttribute('data-load', end);
	});
}

test('the fallback shows while a new src loads, not the previous image', async ({ page }) => {
	await open(page);
	await expect(avatar(page)).toHaveAttribute('data-load', 'loaded');
	let release = () => {};
	const held = new Promise<void>((resolve) => (release = resolve));
	await page.route('**/avatar-test/b.svg', async (route) => {
		await held;
		await serve(route);
	});
	const before = await page.locator('img').elementHandle();
	await press(page, 'Other src');
	await expect(avatar(page)).toHaveAttribute('data-load', 'loading');
	await expect(fallback(page)).toBeVisible();
	expect(await before?.evaluate((image) => image.isConnected)).toBe(false);
	release();
	await expect(avatar(page)).toHaveAttribute('data-load', 'loaded');
});

test('new data with the same src does not start over', async ({ page }) => {
	await open(page);
	await expect(avatar(page)).toHaveAttribute('data-load', 'loaded');
	await press(page, 'Same src again');
	await page.waitForTimeout(50);
	await expect(avatar(page)).toHaveAttribute('data-load', 'loaded');
});

test('a failed image recovers with a new src', async ({ page }) => {
	await open(page);
	await press(page, 'Missing src');
	await expect(avatar(page)).toHaveAttribute('data-load', 'failed');
	await press(page, 'Other src');
	await expect(avatar(page)).toHaveAttribute('data-load', 'loaded');
});

for (const name of ['Empty src', 'No src']) {
	test(`${name}: only the fallback, and no img`, async ({ page }) => {
		await open(page);
		await press(page, name);
		await expect(avatar(page)).toHaveAttribute('data-load', 'empty');
		await expect(fallback(page)).toBeVisible();
		await expect(page.locator('img')).toHaveCount(0);
	});
}

test('it has one name, whichever part shows', async ({ page }) => {
	await open(page);
	for (const name of ['Same src again', 'Missing src', 'No src']) {
		await press(page, name);
		await expect(page.getByRole('img')).toHaveCount(1);
		await expect(page.getByRole('img', { name: 'Ada', exact: true })).toBeVisible();
	}
	await press(page, 'Decorative');
	await expect(page.getByRole('img')).toHaveCount(0);
});
