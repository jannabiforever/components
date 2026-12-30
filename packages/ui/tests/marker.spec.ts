import { expect, test, type Locator } from '@playwright/test';

test.beforeEach(async ({ page }) => {
	// Colours change at once, so a hover colour can be read straight away.
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('/marker');
});

const color = (marker: Locator) => marker.evaluate((element) => getComputedStyle(element).color);

test('a separator centres its label between two lines, also when the label wraps', async ({ page }) => {
	for (const name of ['separator', 'long']) {
		const marker = page.getByTestId('light').getByTestId(name);
		const gaps = await marker.evaluate((element) => {
			const row = element.getBoundingClientRect();
			const first = element.firstElementChild!.getBoundingClientRect();
			const last = element.lastElementChild!.getBoundingClientRect();
			return {
				before: first.left - row.left,
				after: row.right - last.right,
				lines: ['::before', '::after'].map((part) => getComputedStyle(element, part).borderTopWidth)
			};
		});
		expect(gaps.lines, name).toEqual(['1px', '1px']);
		expect(gaps.before, name).toBeCloseTo(gaps.after, 0);
		// The 16px line and the 8px gap survive a label that fills the row.
		expect(gaps.before, name).toBeGreaterThanOrEqual(24);
	}
});

test('only the border variant has a line under it', async ({ page }) => {
	const light = page.getByTestId('light');
	await expect(light.getByTestId('border')).toHaveCSS('border-bottom-width', '1px');
	await expect(light.getByTestId('default')).toHaveCSS('border-bottom-width', '0px');
	const button = light.getByRole('button', { name: 'Read one more, border' });
	await expect(button).toHaveCSS('border-bottom-width', '1px');
	await expect(button).toHaveCSS('border-top-width', '0px');
});

test('assistive technology gets the text and the role, not the icon', async ({ page }) => {
	const light = page.getByTestId('light');
	await expect(light.getByRole('status')).toHaveText('Reading 4 files');
	await expect(light.getByTestId('icon-only')).toMatchAriaSnapshot('- text: Synced');
	await expect(light.getByTestId('separator')).toMatchAriaSnapshot('- text: Explored 4 files');
	await expect(light.getByRole('separator')).toHaveCount(0);
});

test('a button does not submit a form by itself, and works from the keyboard', async ({ page }) => {
	const light = page.getByTestId('light');
	const button = light.getByRole('button', { name: 'Read one more, default' });
	await expect(button).toHaveAttribute('type', 'button');
	// A key press first, so the browser treats the focus as coming from the keyboard.
	await page.keyboard.press('Shift');
	await button.focus();
	await expect(button).toHaveCSS('outline-style', 'solid');
	// The page may not be interactive yet, so press until it answers.
	await expect(async () => {
		await page.keyboard.press('Enter');
		await expect(light.getByRole('status')).not.toHaveText('Reading 4 files', { timeout: 200 });
	}).toPass();
});

test('a link goes to its address', async ({ page }) => {
	await page.getByTestId('light').getByRole('link', { name: 'View the separator change' }).click();
	await expect(page).toHaveURL(/#separator$/);
});

test('only links and enabled buttons react to hover', async ({ page }) => {
	const light = page.getByTestId('light');
	const plain = light.getByTestId('default');
	const muted = await color(plain);
	for (const [marker, reacts] of [
		[plain, false],
		[light.getByRole('button', { name: 'Nothing to revert' }), false],
		[light.getByRole('button', { name: 'Read one more, default' }), true],
		[light.getByRole('link', { name: 'View the default change' }), true]
	] as const) {
		expect(await color(marker)).toBe(muted);
		await marker.hover({ force: true });
		expect((await color(marker)) !== muted).toBe(reacts);
	}
});

test('a default link is only as wide as its text', async ({ page }) => {
	const light = page.getByTestId('light');
	const link = await light.getByRole('link', { name: 'View the default change' }).boundingBox();
	const row = await light.getByTestId('default').boundingBox();
	expect(link!.width).toBeLessThan(row!.width * 0.8);
});
