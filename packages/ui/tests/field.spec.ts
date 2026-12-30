import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
	await page.goto('/field', { waitUntil: 'networkidle' });
});

test('messages follow the value, one as text and more as a list', async ({ page }) => {
	const password = page.getByLabel('Password');
	await expect(page.getByRole('listitem')).toHaveText([
		'Use at least 8 characters.',
		'Use at least one number.'
	]);
	await password.fill('abcdefgh');
	await expect(page.getByRole('listitem')).toHaveCount(0);
	await expect(password).toHaveAccessibleDescription('Use at least one number.');
	await password.fill('abcdefg1');
	await expect(password).not.toHaveAttribute('aria-invalid');
	await expect(password).toHaveAccessibleDescription('');
});

test('an empty error takes no space but stays announced', async ({ page }) => {
	const error = page.locator('.field', { hasText: 'Name' }).first().locator('.field-error');
	await expect(error).toHaveAttribute('aria-live', 'polite');
	await expect(error).toHaveCSS('position', 'absolute');
	await expect(error).not.toHaveCSS('display', 'none');
});

test('a responsive field follows the width of its group', async ({ page }) => {
	const field = page.getByTestId('responsive');
	await expect(field).toHaveCSS('flex-direction', 'row');
	await page.setViewportSize({ width: 360, height: 800 });
	await expect(field).toHaveCSS('flex-direction', 'column');
});

test('the whole card chooses its option', async ({ page }) => {
	const solo = page.getByRole('radio', { name: 'Solo' });
	await page.getByTestId('solo').click({ position: { x: 5, y: 5 } });
	await expect(solo).toBeChecked();
	await page.getByRole('radio', { name: 'Team' }).click();
	await expect(solo).not.toBeChecked();
});

test('a link in a card works without choosing it', async ({ page }) => {
	await page.getByRole('link', { name: 'Details' }).click();
	await expect(page).toHaveURL(/#solo$/);
	await expect(page.getByRole('radio', { name: 'Solo' })).not.toBeChecked();
});

test('a disabled set disables and dims its fields once', async ({ page }) => {
	await page.getByLabel('Disable billing').check();
	await expect(page.getByRole('radio', { name: 'Solo' })).toBeDisabled();
	const label = page.getByTestId('solo').getByText('Solo', { exact: true });
	const opacity = await label.evaluate((element) => {
		let total = 1;
		for (let at: Element | null = element; at; at = at.parentElement)
			total *= Number(getComputedStyle(at).opacity);
		return total;
	});
	expect(opacity).toBe(0.5);
	await page.getByTestId('solo').click({ position: { x: 5, y: 5 } });
	await expect(page.getByRole('radio', { name: 'Team' })).toBeChecked();
});

test('only a checked control makes a card look chosen', async ({ page }) => {
	const background = (card: string) =>
		page.getByTestId(card).evaluate((element) => getComputedStyle(element).backgroundColor);
	// A selected <option> is `:checked` too.
	await expect(page.getByTestId('country').locator('option:checked')).toHaveCount(1);
	expect(await background('country')).toBe(await background('solo'));
	expect(await background('team')).not.toBe(await background('solo'));
});
