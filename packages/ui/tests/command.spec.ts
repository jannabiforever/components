import { expect, test, type Page } from '@playwright/test';

const field = (page: Page, name: string) => page.getByRole('combobox', { name, exact: true });
const list = (page: Page, name: string) => page.getByRole('listbox', { name, exact: true });
const options = (page: Page, name: string) => list(page, name).getByRole('option');
const active = (page: Page, name: string) => list(page, name).locator('[data-active]');

test.beforeEach(async ({ page }) => {
	await page.goto('/command', { waitUntil: 'networkidle' });
	// The first command becomes active once hydrated.
	await expect(active(page, 'Commands')).toHaveCount(1);
});

test('typing finds commands, best first, and Enter runs one', async ({ page }) => {
	const input = field(page, 'Commands');
	await expect(options(page, 'Commands')).toHaveCount(7);
	await input.pressSequentially('p');
	await expect(options(page, 'Commands')).toHaveText([/Profile/, /Open calendar/]);
	await expect(active(page, 'Commands')).toContainText('Profile');
	await expect(active(page, 'Commands')).toHaveAttribute('aria-selected', 'true');
	await expect(input).toHaveAttribute(
		'aria-activedescendant',
		(await active(page, 'Commands').getAttribute('id')) ?? ''
	);
	await input.press('ArrowDown');
	await input.press('Enter');
	await expect(page.getByTestId('inline')).toHaveText('calendar');
	await expect(page.getByTestId('submits')).toHaveText('0');
	await expect(input).toBeFocused();
	await expect(input).toHaveValue('p');
});

test('finds by keyword and by an unfinished Korean syllable', async ({ page }) => {
	const input = field(page, 'Commands');
	await input.fill('date');
	await expect(options(page, 'Commands')).toHaveText([/Open calendar/]);
	await input.fill('하');
	await expect(options(page, 'Commands')).toHaveText([/한국어로 바꾸기/]);
});

test('says when nothing matches, and Enter does nothing then', async ({ page }) => {
	const input = field(page, 'Commands');
	await input.fill('zzz');
	await expect(page.getByRole('status').filter({ hasText: 'No results found.' })).toBeVisible();
	await expect(list(page, 'Commands').getByRole('group')).toHaveCount(0);
	await expect(input).not.toHaveAttribute('aria-activedescendant');
	await input.press('Enter');
	await expect(page.getByTestId('runs')).toHaveText('0');
	await expect(page.getByTestId('submits')).toHaveText('0');
	await input.fill('');
	await expect(active(page, 'Commands')).toContainText('Open calendar');
});

test('disabled commands are passed over and cannot be clicked', async ({ page }) => {
	const input = field(page, 'Commands');
	const calculator = list(page, 'Commands').getByRole('option', { name: 'Calculator' });
	await expect(calculator).toHaveAttribute('aria-disabled', 'true');
	await calculator.click({ force: true });
	await expect(page.getByTestId('runs')).toHaveText('0');
	await input.focus();
	await input.press('ArrowDown');
	await input.press('ArrowDown');
	await expect(active(page, 'Commands')).toContainText('Profile');
});

test('a click runs a command and keeps focus in the field', async ({ page }) => {
	const input = field(page, 'Commands');
	await input.focus();
	await list(page, 'Commands').getByRole('option', { name: 'Billing' }).click();
	await expect(page.getByTestId('inline')).toHaveText('billing');
	await expect(page.getByTestId('runs')).toHaveText('1');
	await expect(input).toBeFocused();
});

test('holding Enter runs once', async ({ page }) => {
	await field(page, 'Commands').focus();
	await page.keyboard.down('Enter');
	await page.keyboard.down('Enter');
	await page.keyboard.up('Enter');
	await expect(page.getByTestId('runs')).toHaveText('1');
});

test('keeps the active command in view, and shows the heading at the top', async ({ page }) => {
	const input = field(page, 'Files');
	const box = list(page, 'Files');
	await input.focus();
	// Only the list scrolls by itself, not the page, and WebKit leaves it below the window when the field gets focus.
	await box.evaluate((element) => element.scrollIntoView({ block: 'center' }));
	for (let press = 0; press < 5; press++) await input.press('PageDown');
	await expect(active(page, 'Files')).toHaveText('File 40');
	await expect(active(page, 'Files')).toBeInViewport({ ratio: 0.9 });
	// This list stops at the end.
	await input.press('ArrowDown');
	await expect(active(page, 'Files')).toHaveText('File 40');
	for (let press = 0; press < 5; press++) await input.press('PageUp');
	await expect(active(page, 'Files')).toHaveText('File 1');
	await expect.poll(() => box.evaluate((element) => element.scrollTop)).toBe(0);

	await input.press('PageDown');
	await input.press('PageDown');
	await expect.poll(() => box.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
	await input.fill('file');
	await expect(active(page, 'Files')).toHaveText('File 1');
	await expect.poll(() => box.evaluate((element) => element.scrollTop)).toBe(0);
});

test('a search on a server says that it is loading, then takes the first result', async ({ page }) => {
	const input = field(page, 'People');
	await expect(options(page, 'People')).toHaveCount(3);
	await expect(active(page, 'People')).toHaveText('Ada');
	await input.fill('gr');
	await expect(page.getByRole('status').filter({ hasText: 'Searching...' })).toBeVisible();
	await expect(list(page, 'People')).toHaveAttribute('aria-busy', 'true');
	await expect(options(page, 'People')).toHaveText(['Grace']);
	await expect(active(page, 'People')).toHaveText('Grace');
	await expect(list(page, 'People')).not.toHaveAttribute('aria-busy');
	// The app clears the text after choosing.
	await input.press('Enter');
	await expect(input).toHaveValue('');
	await expect(options(page, 'People')).toHaveCount(3);
});

test('keys are left alone while text is composed', async ({ page }) => {
	const input = field(page, 'Commands');
	await input.focus();
	await input.dispatchEvent('keydown', { key: 'Enter', isComposing: true });
	await input.dispatchEvent('keydown', { key: 'Enter', keyCode: 229 });
	await expect(page.getByTestId('runs')).toHaveText('0');
});

test.describe('dialog', () => {
	const dialog = (page: Page) => page.getByRole('dialog', { name: 'Command menu' });

	test('gives back the chosen command, and starts over the next time', async ({ page }) => {
		const button = page.getByRole('button', { name: /Open menu/ });
		await button.click();
		await expect(field(page, 'Command menu')).toBeFocused();
		await page.keyboard.type('bill');
		await expect(page.getByTestId('searched')).toHaveText('bill');
		await expect(options(page, 'Command menu')).toHaveCount(1);
		await page.keyboard.press('Enter');
		await expect(dialog(page)).toHaveCount(0);
		await expect(page.getByTestId('chosen')).toHaveText('Billing');
		await expect(button).toBeFocused();
		await expect(page.getByTestId('searched')).toHaveText('nothing');

		await button.click();
		await expect(field(page, 'Command menu')).toHaveValue('');
		await expect(options(page, 'Command menu')).toHaveCount(7);
	});

	test('closes with Escape, the button and the shortcut, without a command', async ({ page }) => {
		const ways = {
			escape: () => page.keyboard.press('Escape'),
			button: () => page.getByRole('button', { name: 'Close' }).click(),
			shortcut: () => page.keyboard.press('Control+k')
		};
		for (const close of Object.values(ways)) {
			await page.keyboard.press('Control+k');
			await expect(dialog(page)).toBeVisible();
			await close();
			await expect(dialog(page)).toHaveCount(0);
			await expect(page.getByTestId('chosen')).toHaveText('nothing');
		}
	});

	test('fits a small screen, and only the list scrolls', async ({ page }) => {
		await page.setViewportSize({ width: 320, height: 360 });
		await page.keyboard.press('Control+k');
		await expect(dialog(page)).toHaveCSS('opacity', '1');
		const box = await dialog(page).boundingBox();
		expect(box!.x).toBeGreaterThanOrEqual(15);
		expect(box!.y + box!.height).toBeLessThanOrEqual(360);
		await page.keyboard.press('ArrowUp');
		await expect(active(page, 'Command menu')).toContainText('한국어로 바꾸기');
		await expect(active(page, 'Command menu')).toBeInViewport({ ratio: 1 });
		await expect(field(page, 'Command menu')).toBeInViewport({ ratio: 1 });
	});
});
