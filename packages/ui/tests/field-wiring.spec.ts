import { expect, test, type Page } from '@playwright/test';

const email = (page: Page) => page.getByRole('textbox', { name: 'Email' });

test.describe('in the page', () => {
	test.beforeEach(async ({ page }) => {
		await page.goto('/field/wiring', { waitUntil: 'networkidle' });
	});

	test('a label, description and error reach the control', async ({ page }) => {
		await expect(email(page)).toHaveAccessibleDescription(
			'Work address preferred. We never share it. Enter an email address'
		);
		await expect(email(page)).toHaveAttribute('aria-invalid', 'true');
		await expect(email(page)).toHaveAttribute('required', '');
	});

	test('the message and aria-invalid go away together', async ({ page }) => {
		await email(page).fill('a@b');
		await expect(page.getByText('Enter an email address')).toHaveCount(0);
		await expect(email(page)).not.toHaveAttribute('aria-invalid');
		await expect(email(page)).toHaveAccessibleDescription('Work address preferred. We never share it.');
		await email(page).fill('a');
		await expect(email(page)).toHaveAccessibleDescription(/Enter an email address$/);
	});

	test('a removed description is no longer referred to', async ({ page }) => {
		await page.getByLabel('Show help').uncheck();
		await expect(email(page)).toHaveAccessibleDescription(
			'Work address preferred. Enter an email address'
		);
		const ids = (await email(page).getAttribute('aria-describedby'))!.split(' ');
		for (const id of ids) await expect(page.locator(`[id="${id}"]`)).toHaveCount(1);
		await page.getByLabel('Show help').check();
		await expect(email(page)).toHaveAccessibleDescription(/We never share it\./);
	});

	test('clicking the label focuses an input', async ({ page }) => {
		await page.getByText('Email', { exact: true }).click();
		await expect(email(page)).toBeFocused();
	});

	test("the control's own id is kept, and preventDefault on the label works", async ({ page }) => {
		const input = page.getByRole('textbox', { name: 'Prevented' });
		await expect(input).toHaveAttribute('id', 'my-id');
		await page.getByText('Prevented', { exact: true }).click();
		await expect(input).not.toBeFocused();
	});

	test('clicking the label can focus a button without clicking it', async ({ page }) => {
		await page.getByText('Fruit').click({ position: { x: 3, y: 5 } });
		await expect(page.getByRole('combobox', { name: 'Fruit' })).toBeFocused();
		await expect(page.locator('output')).toHaveText('0');
	});

	test('a link inside the label still works', async ({ page }) => {
		await page.getByRole('link', { name: 'what is this' }).click();
		await expect(page).toHaveURL(/#fruit$/);
		await expect(page.getByRole('combobox', { name: 'Fruit' })).not.toBeFocused();
	});

	test('clicking the label can activate a button once', async ({ page }) => {
		await page.getByText('Airplane mode').click();
		await expect(page.getByRole('switch', { name: 'Airplane mode' })).toBeChecked();
	});

	test('a plain button keeps its value in its name', async ({ page }) => {
		await expect(page.getByRole('button', { name: 'Date 30 Dec', exact: true })).toBeVisible();
	});

	test('an element that is not a form control is named and clicked', async ({ page }) => {
		await page.getByText('Volume', { exact: true }).click();
		await expect(page.getByRole('slider', { name: 'Volume' })).toBeFocused();
		await expect(page.locator('output')).toHaveText('1');
	});

	test('a title names a control', async ({ page }) => {
		await expect(page.getByRole('textbox', { name: 'Balance' })).toBeVisible();
	});

	test('a set is described, and disables what the browser does not', async ({ page }) => {
		const set = page.getByRole('group', { name: 'Sound' });
		await expect(set).toHaveAccessibleDescription('Applies everywhere. Pick a volume');
		const slider = page.getByRole('slider');
		await expect(slider).not.toHaveAttribute('aria-disabled');
		await page.getByLabel('Disable the set').check();
		await expect(slider).toHaveAttribute('aria-disabled', 'true');
		await expect(page.getByRole('textbox', { name: 'Balance' })).toBeDisabled();
		await page.getByText('Volume', { exact: true }).click();
		await expect(slider).not.toBeFocused();
		await expect(page.locator('output')).toHaveText('0');
	});

	test('a control outside a Field keeps its own attributes', async ({ page }) => {
		const alone = page.getByRole('textbox', { name: 'Alone' });
		await expect(alone).toHaveAttribute('required', '');
		await expect(alone).not.toHaveAttribute('aria-describedby');
	});

	test('no id is used twice', async ({ page }) => {
		const ids = await page.locator('[id]').evaluateAll((all) => all.map((element) => element.id));
		expect(new Set(ids).size).toBe(ids.length);
	});
});

test('server HTML already links a control to what comes before it', async ({ browser }) => {
	const context = await browser.newContext({ javaScriptEnabled: false });
	const page = await context.newPage();
	await page.goto('/field/wiring');
	await expect(email(page)).toHaveAccessibleDescription('Work address preferred. We never share it.');
	await expect(email(page)).toHaveAttribute('aria-invalid', 'true');
	await context.close();
});

test('hydration reports nothing', async ({ page }) => {
	const messages: string[] = [];
	page.on('console', (message) => {
		if (['warning', 'error'].includes(message.type())) messages.push(message.text());
	});
	page.on('pageerror', (error) => messages.push(error.message));
	await page.goto('/field/wiring', { waitUntil: 'networkidle' });
	expect(messages).toEqual([]);
});
