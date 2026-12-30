import { expect, test, type Page } from '@playwright/test';

const toggle = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const expectOn = (page: Page, name: string, on: boolean) =>
	expect(toggle(page, name)).toHaveAttribute('aria-pressed', String(on));

test.beforeEach(async ({ page }) => {
	await page.goto('/toggle', { waitUntil: 'networkidle' });
});

test('a mouse, Enter and Space each toggle once, before onpress runs', async ({ page }) => {
	await expectOn(page, 'Bold', false);
	await toggle(page, 'Bold').click();
	await expectOn(page, 'Bold', true);
	await toggle(page, 'Bold').press('Enter');
	await expectOn(page, 'Bold', false);
	await toggle(page, 'Bold').press('Space');
	await expectOn(page, 'Bold', true);
	await expect(page.getByLabel('Bold value')).toHaveText('true');
	await expect(page.getByRole('listitem')).toHaveText([
		'mouse true',
		'keyboard false',
		'keyboard true'
	]);
});

test('holding does not toggle, and letting go outside does nothing', async ({ page }) => {
	await toggle(page, 'Bold').hover();
	await page.mouse.down();
	await expect(toggle(page, 'Bold')).toHaveAttribute('data-pressed');
	await expectOn(page, 'Bold', false);
	await page.mouse.move(600, 600);
	await page.mouse.up();
	await expectOn(page, 'Bold', false);
});

test('follows a change from outside', async ({ page }) => {
	await page.getByRole('button', { name: 'Turn Bold on' }).click();
	await expectOn(page, 'Bold', true);
});

test('keeps its own state without a binding', async ({ page }) => {
	await expectOn(page, 'Starts on', true);
	await toggle(page, 'Starts on').click();
	await expectOn(page, 'Starts on', false);
});

test('a setter can refuse the change', async ({ page }) => {
	await toggle(page, 'Locked').click();
	await expect(page.getByRole('listitem')).toHaveText(['refused']);
	await expectOn(page, 'Locked', false);
});

test('disabled keeps what it was', async ({ page }) => {
	await toggle(page, 'Bold').click();
	await page.getByLabel('Disable Bold').check();
	await expect(toggle(page, 'Bold')).toBeDisabled();
	await toggle(page, 'Bold').click({ force: true });
	await expectOn(page, 'Bold', true);
});

test('does not submit a form', async ({ page }) => {
	await toggle(page, 'In a form').click();
	await expectOn(page, 'In a form', true);
	await expect(page.getByRole('listitem')).toHaveCount(0);
});
