import { expect, test } from '@playwright/test';

test('only a labelled spinner is a status, and its label is real text', async ({ page }) => {
	await page.goto('/spinner');
	await expect(page.getByRole('status')).toHaveCount(1);
	await expect(page.getByRole('status')).toHaveText('Loading messages');
	await expect(page.getByTestId('beside-text')).toMatchAriaSnapshot('- paragraph: Saving…');
	await expect(page.getByRole('button', { name: 'Processing', exact: true })).toBeVisible();
});

test('size follows the font size', async ({ page }) => {
	await page.goto('/spinner');
	await expect(page.getByTestId('large')).toHaveCSS('width', '32px');
	await expect(page.getByTestId('large')).toHaveCSS('height', '32px');
});

for (const [reducedMotion, turns] of [['no-preference', true], ['reduce', false]] as const) {
	test(`with reduced motion set to ${reducedMotion}, it ${turns ? 'turns' : 'fades without turning'}`, async ({ page }) => {
		await page.emulateMedia({ reducedMotion });
		await page.goto('/spinner');
		// Samples a fixed point of the running animation, so the test does not wait on a clock.
		const style = await page.getByTestId('large').locator('svg').evaluate((element) => {
			const [animation] = element.getAnimations();
			if (!animation) throw new Error('not animated');
			animation.pause();
			animation.currentTime = 500;
			const { rotate, opacity } = getComputedStyle(element);
			return { rotate, faded: Number(opacity) < 1 };
		});
		expect(style).toEqual(turns ? { rotate: '180deg', faded: false } : { rotate: 'none', faded: true });
	});
}
