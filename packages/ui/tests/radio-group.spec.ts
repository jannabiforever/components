import { expect, test } from '@playwright/test';

const url = '/radio-group';
test.beforeEach(({ page }) => page.goto(url, { waitUntil: 'networkidle' }));

test('a label chooses its option, and the app can choose too', async ({ page }) => {
	await page.getByText('Default', { exact: true }).click();
	await expect(page.getByRole('radio', { name: 'Default' })).toBeChecked();
	await page.getByRole('button', { name: 'Choose compact' }).click();
	await expect(page.getByRole('radio', { name: 'Compact' })).toBeChecked();
	await expect(page.getByTestId('density').getByRole('radio', { checked: true })).toHaveCount(1);
});

test('the initial option coming back does not take the choice', async ({ page }) => {
	const toggle = page.getByRole('button', { name: 'Toggle comfortable' });
	const compact = page.getByRole('radio', { name: 'Compact' });
	await compact.check();
	await toggle.click();
	await expect(page.getByRole('radio', { name: 'Comfortable' })).toHaveCount(0);
	await toggle.click();
	await expect(page.getByRole('radio', { name: 'Comfortable' })).not.toBeChecked();
	await expect(compact).toBeChecked();
});

test('the chosen radio is still chosen after leaving the page and coming back', async ({ page }) => {
	const toggle = page.getByRole('button', { name: 'Toggle comfortable' });
	await toggle.click();
	await expect(page.getByTestId('density').getByRole('radio', { checked: true })).toHaveCount(0);
	await toggle.click();
	await expect(page.getByRole('radio', { name: 'Comfortable' })).toBeChecked();
	await expect(page.getByTestId('changes')).toBeEmpty();
});

test('a Field names the group, and a Field inside it names one radio', async ({ page }) => {
	const group = page.getByRole('radiogroup', { name: 'Plan' });
	await expect(group).toHaveAccessibleDescription('You can change this later.');
	const pro = group.getByRole('radio', { name: 'Pro' });
	await expect(pro).toHaveAccessibleDescription('For growing businesses.');
	await page.getByTestId('pro').click({ position: { x: 5, y: 5 } });
	await expect(pro).toBeChecked();
});

test('required and invalid come from the Field', async ({ page }) => {
	const group = page.getByRole('radiogroup', { name: 'Size' });
	const small = page.getByRole('radio', { name: 'Small' });
	await expect(group).toHaveAttribute('aria-required', 'true');
	await expect(group).toHaveAttribute('aria-invalid', 'true');
	await expect(small).toHaveAccessibleName('Small');
	await expect(small).not.toHaveAttribute('aria-invalid');
	await page.getByRole('button', { name: 'Send' }).click();
	await expect(page.getByTestId('sent')).toBeEmpty();
	await small.check();
	await expect(group).not.toHaveAttribute('aria-invalid');
});

test('sends the choice, and nothing for a group without a name', async ({ page }) => {
	await page.getByRole('radio', { name: 'Large' }).check();
	await page.getByRole('button', { name: 'Send' }).click();
	await expect(page.getByTestId('sent')).toHaveText('[["size","l"]]');
});

test('reset goes back to the initial option, without onvaluechange', async ({ page }) => {
	const large = page.getByRole('radio', { name: 'Large' });
	const no = page.getByRole('radio', { name: 'لا' });
	await large.check();
	await no.check();
	await page.getByRole('button', { name: 'Reset' }).click();
	await expect(large).not.toBeChecked();
	await expect(page.getByRole('radio', { name: 'نعم' })).toBeChecked();
	// The handle was reset too, or the error would be gone.
	await expect(page.getByText('Choose a size.')).toBeVisible();
	await expect(page.getByTestId('changes')).toHaveText('l');
	await large.check();
	await expect(large).toBeChecked();
});

for (const target of ['form', 'window'] as const) {
	test(`a reset cancelled on the ${target} changes nothing`, async ({ page }) => {
		await page.evaluate((target) => {
			const cancel = (event: Event) => event.preventDefault();
			(target === 'window' ? window : document.querySelector('form')!).addEventListener('reset', cancel);
		}, target);
		const large = page.getByRole('radio', { name: 'Large' });
		await large.check();
		await page.getByRole('button', { name: 'Reset' }).click();
		// Long enough for a late reset to show.
		await page.waitForTimeout(100);
		await expect(large).toBeChecked();
		await expect(page.getByText('Choose a size.')).toBeHidden();
	});
}

test('a disabled Field disables every radio', async ({ page }) => {
	const group = page.getByRole('radiogroup', { name: 'Locked' });
	await expect(group).toHaveAttribute('aria-disabled', 'true');
	await expect(group.getByRole('radio', { name: 'First' })).toBeDisabled();
	await expect(group.getByRole('radio', { name: 'Second' })).toBeDisabled();
	await expect(group.locator('.field[data-disabled]')).toHaveCount(2);
});

test('a choice made before the code loads is kept', async ({ page }) => {
	let release = () => {};
	const held = new Promise<void>((resolve) => (release = resolve));
	await page.route(/\.(js|ts|svelte)(\?|$)|\/@/, async (route) => {
		await held;
		await route.continue();
	});
	await page.goto(url, { waitUntil: 'commit' });
	const large = page.getByRole('radio', { name: 'Large' });
	await large.check();
	await expect(page.getByTestId('changes')).toBeEmpty();
	release();
	await expect(page.getByTestId('changes')).toHaveText('l');
	await expect(large).toBeChecked();
	await expect(page.getByText('Choose a size.')).toBeHidden();
});

test('forced colours leave the drawing to the browser', async ({ page, browserName }) => {
	test.skip(browserName === 'webkit', 'WebKit has no forced colours');
	await page.emulateMedia({ forcedColors: 'active' });
	await expect(page.getByRole('radio', { name: 'Default' })).toHaveCSS('appearance', 'auto');
});
