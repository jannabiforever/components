import { expect, test, type Page } from '@playwright/test';

const alert = (page: Page) => page.getByRole('alertdialog');
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const answers = (page: Page) => page.locator('#log');

test.beforeEach(async ({ page }) => {
	await page.goto('/alert-dialog', { waitUntil: 'networkidle' });
});

test('has a role, a name and a description', async ({ page }) => {
	await button(page, 'delete').click();
	await expect(alert(page)).toHaveAccessibleName('Delete a.txt?');
	await expect(alert(page)).toHaveAccessibleDescription('This cannot be undone.');
});

test('each way out has its own answer and gives focus back', async ({ page }) => {
	const opener = button(page, 'delete');
	const ways = {
		action: () => button(page, 'Delete').click(),
		cancel: () => button(page, 'Cancel').click(),
		dismissed: () => page.keyboard.press('Escape')
	};
	const expected: string[] = [];
	for (const [answer, leave] of Object.entries(ways)) {
		await opener.click();
		await expect(alert(page)).toBeVisible();
		await leave();
		expected.push(answer);
		await expect(answers(page)).toHaveText(expected.join(','));
		await expect(alert(page)).toHaveCount(0);
		await expect(opener).toBeFocused();
	}
});

test('focus starts on Cancel, even when Action comes first', async ({ page }) => {
	await button(page, 'delete').click();
	await expect(button(page, 'Cancel')).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(answers(page)).toHaveText('cancel');
});

test('an autofocus before Cancel wins, and a disabled Action cannot answer', async ({ page }) => {
	await button(page, 'delete by name').click();
	await expect(page.getByLabel('name')).toBeFocused();
	await expect(button(page, 'Delete')).toBeDisabled();
	await page.keyboard.type('a.txt');
	await button(page, 'Delete').click();
	await expect(answers(page)).toHaveText('action');
});

test('an Enter still held from opening it does not answer', async ({ page }) => {
	await button(page, 'delete').focus();
	await page.keyboard.down('Enter');
	await expect(button(page, 'Cancel')).toBeFocused();
	// A second `down` without an `up` is a key repeat.
	for (let i = 0; i < 3; i++) await page.keyboard.down('Enter');
	await page.keyboard.up('Enter');
	await page.waitForTimeout(100);
	await expect(alert(page)).toBeVisible();
	await expect(answers(page)).toBeEmpty();
	await page.keyboard.press('Enter');
	await expect(answers(page)).toHaveText('cancel');
});

test('a click outside does not close it', async ({ page }) => {
	await button(page, 'delete').click();
	await expect(alert(page)).toBeVisible();
	await page.mouse.click(3, 3);
	await page.waitForTimeout(100);
	await expect(alert(page)).toBeVisible();
	await expect(answers(page)).toBeEmpty();
});

test('over another dialog, Escape follows the rules and focus goes back', async ({ page }) => {
	await button(page, 'edit').click();
	await button(page, 'delete from editor').click();
	await expect(alert(page)).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(answers(page)).toHaveText('dismissed');
	await expect(alert(page)).toHaveCount(0);
	await expect(button(page, 'delete from editor')).toBeFocused();
});

test('its content going away answers too', async ({ page }) => {
	await button(page, 'delete then unmount').click();
	await expect(alert(page)).toBeVisible();
	await expect(answers(page)).toHaveText('dismissed');
	await expect(alert(page)).toHaveCount(0);
});

test('opening one without a title fails', async ({ page, browserName }) => {
	const logged: string[] = [];
	page.on('console', (message) => logged.push(message.text()));
	await button(page, 'no title').click();
	await expect(page.getByText('cannot show it')).toBeVisible();
	await expect(alert(page)).toHaveCount(0);
	// SvelteKit hides the message from the boundary but logs it. Firefox does not give its text.
	if (browserName !== 'firefox') {
		await expect
			.poll(() => logged.join())
			.toContain('This alert dialog has no AlertDialog.Title');
	}
});
