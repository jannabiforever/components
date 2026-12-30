import { expect, test, type Page } from '@playwright/test';

test.beforeEach(({ page }) => page.goto('/checkbox', { waitUntil: 'networkidle' }));

const box = (page: Page, name: string) => page.getByRole('checkbox', { name, exact: true });
const mixed = (page: Page, name: string) =>
	expect(box(page, name)).toBeChecked({ indeterminate: true });

test('the mouse, Space and the label toggle it', async ({ page }) => {
	const terms = box(page, 'Accept terms');
	await terms.click();
	await expect(terms).toBeChecked();
	await terms.press('Space');
	await expect(terms).not.toBeChecked();
	await page.getByText('Accept terms', { exact: true }).click();
	await expect(terms).toBeChecked();
	// Two checkboxes bound to one state.
	await expect(box(page, 'I accept the terms')).toBeChecked();
});

test('a click on an indeterminate one checks it, and onchange sees the new state', async ({ page }) => {
	await mixed(page, 'Some selected');
	await box(page, 'Some selected').click();
	await expect(page.getByTestId('states')).toHaveText('checked unchecked');
	await expect(page.getByTestId('changes')).toHaveText('checked/checked');
	await page.getByRole('button', { name: 'Make indeterminate' }).click();
	await mixed(page, 'Some selected');
	await expect(page.getByTestId('changes')).toHaveText('checked/checked');
});

test('a reset goes back to the default, also to indeterminate', async ({ page }) => {
	await box(page, 'Some selected').click();
	await page.getByRole('button', { name: 'Reset' }).click();
	await expect(page.getByTestId('states')).toHaveText('indeterminate checked');
	await mixed(page, 'Some selected');
	await expect(box(page, 'Differs from the default')).toBeChecked();
	await expect(page.getByTestId('changes')).toHaveText('checked/checked');
});

test('a cancelled reset changes nothing', async ({ page }) => {
	await page.evaluate(() =>
		window.addEventListener('reset', (event) => event.preventDefault())
	);
	await box(page, 'Some selected').click();
	await page.getByRole('button', { name: 'Reset' }).click();
	await expect(page.getByTestId('states')).toHaveText('checked unchecked');
	await expect(box(page, 'Some selected')).toBeChecked();
});

test('the box follows the state when the app refuses a click', async ({ page }) => {
	const refuses = box(page, 'Refuses every click');
	await refuses.click();
	await expect(refuses).not.toBeChecked();
	await refuses.click();
	await expect(refuses).not.toBeChecked();
});

test('checkboxes with one name are sent together, without the indeterminate one', async ({ page }) => {
	const send = page.getByRole('button', { name: 'Send disks' });
	await mixed(page, 'Everything');
	await send.click();
	await expect(page.getByTestId('sent')).toHaveText('[["disk","hard"],["disk","external"]]');
	await box(page, 'Everything').click();
	await expect(box(page, 'Connected servers')).toBeChecked();
	await send.click();
	await expect(page.getByTestId('sent')).toHaveText(
		'[["all","on"],["disk","hard"],["disk","external"],["disk","servers"]]'
	);
	await box(page, 'Hard disks').click();
	await mixed(page, 'Everything');
});

test('required and the error come from the Field', async ({ page }) => {
	const accept = box(page, 'I accept the terms');
	await expect(accept).toHaveAttribute('aria-invalid', 'true');
	await expect(accept).toHaveAccessibleDescription('Accept the terms to continue.');
	await page.getByRole('button', { name: 'Send', exact: true }).click();
	await expect(page.getByTestId('sent')).toBeEmpty();
	await accept.click();
	await expect(accept).not.toHaveAttribute('aria-invalid');
	await page.getByRole('button', { name: 'Send', exact: true }).click();
	await expect(page.getByTestId('sent')).toHaveText('[["terms","yes"]]');
	await expect(box(page, 'Locked')).toBeDisabled();
});

test('the whole card toggles it, and shows it', async ({ page }) => {
	const card = page.getByTestId('card');
	const border = () => card.evaluate((element) => getComputedStyle(element).borderColor);
	const checked = await border();
	await card.click({ position: { x: 5, y: 5 } });
	await expect(box(page, 'Enable notifications')).not.toBeChecked();
	await expect.poll(border).not.toBe(checked);
	await box(page, 'Enable notifications').click();
	await expect(box(page, 'Enable notifications')).toBeChecked();
	await expect.poll(border).toBe(checked);
});

test('a click before the code loads is kept', async ({ page }) => {
	let release = () => {};
	const held = new Promise<void>((resolve) => (release = resolve));
	await page.route(/\.(js|ts|svelte)(\?|$)|@vite|@id/, async (route) => {
		await held;
		await route.continue();
	});
	await page.goto('/checkbox', { waitUntil: 'commit' });
	// Server HTML has no way to say indeterminate.
	await expect(box(page, 'Some selected')).toBeChecked({ indeterminate: false, checked: false });
	await expect(box(page, 'Send me updates')).toBeChecked();
	await expect(box(page, 'Differs from the default')).not.toBeChecked();
	await box(page, 'Some selected').click();
	await box(page, 'Send me updates').click();
	release();
	await expect(page.getByTestId('changes')).toHaveText('checked/checked');
	await expect(box(page, 'Some selected')).toBeChecked();
	await expect(box(page, 'Send me updates')).not.toBeChecked();
	await expect(box(page, 'Differs from the default')).not.toBeChecked();
});

test('forced colours leave the drawing to the browser', async ({ page, browserName }) => {
	test.skip(browserName === 'webkit', 'WebKit has no forced colours');
	await expect(box(page, 'Accept terms')).toHaveCSS('appearance', 'none');
	await page.emulateMedia({ forcedColors: 'active' });
	await expect(box(page, 'Accept terms')).toHaveCSS('appearance', 'auto');
});

test('keeps the class it is given', async ({ page }) => {
	await expect(page.locator('input.mine')).toHaveClass(/checkbox/);
});
