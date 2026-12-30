import { expect, test, type Page } from '@playwright/test';

const trigger = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const text = (page: Page, name: string) => page.getByText(`Text of ${name}`, { exact: true });
const log = (page: Page) => page.getByRole('listitem');

test.beforeEach(async ({ page }) => {
	await page.goto('/collapsible', { waitUntil: 'networkidle' });
});

test('a press opens and closes it', async ({ page }) => {
	await expect(trigger(page, 'plain')).toHaveAttribute('aria-expanded', 'false');
	await expect(text(page, 'plain')).toBeHidden();
	await trigger(page, 'plain').click();
	await expect(trigger(page, 'plain')).toHaveAttribute('aria-expanded', 'true');
	await expect(text(page, 'plain')).toBeVisible();
	await trigger(page, 'plain').click();
	await expect(text(page, 'plain')).toBeHidden();
	await expect(log(page)).toHaveText(['plain open user:press', 'plain closed user:press']);
});

for (const key of ['Enter', 'Space']) {
	test(`${key} opens and closes it`, async ({ page }) => {
		await trigger(page, 'plain').press(key);
		await expect(text(page, 'plain')).toBeVisible();
		await trigger(page, 'plain').press(key);
		await expect(text(page, 'plain')).toBeHidden();
	});
}

test('it can start open', async ({ page }) => {
	await expect(text(page, 'started')).toBeVisible();
	await trigger(page, 'started').click();
	await expect(text(page, 'started')).toBeHidden();
});

test('the trigger points at its own panel', async ({ page }) => {
	const id = await trigger(page, 'started').getAttribute('aria-controls');
	await expect(page.locator(`[id="${id}"]`)).toHaveText('Text of started');
});

test('closed content is out of the tab order', async ({ page }) => {
	await trigger(page, 'plain').focus();
	await page.keyboard.press('Tab');
	await expect(trigger(page, 'started')).toBeFocused();
	await trigger(page, 'plain').press('Enter');
	await page.keyboard.press('Tab');
	await expect(page.getByLabel('Field')).toBeFocused();
});

test('disabled stops the user but not the app, and can change', async ({ page }) => {
	await expect(trigger(page, 'lockable')).toBeDisabled();
	await trigger(page, 'lockable').click({ force: true });
	await expect(text(page, 'lockable')).toBeHidden();
	await trigger(page, 'Toggle from the app').click();
	await expect(text(page, 'lockable')).toBeVisible();
	await expect(log(page)).toHaveCount(0);

	await page.getByLabel('Locked').uncheck();
	await trigger(page, 'lockable').click();
	await expect(text(page, 'lockable')).toBeHidden();
	await expect(log(page)).toHaveText(['lockable closed user:press']);
});

test('the browser can reveal closed content, unless disabled', async ({ page }) => {
	const supported = await page.evaluate(() => 'onbeforematch' in document.body);
	test.skip(!supported, 'This browser has no hidden="until-found"');

	// A link to content in the panel fires the same event as find in page.
	await page.getByRole('link', { name: 'To plain' }).click();
	await expect(text(page, 'plain')).toBeVisible();
	await expect(trigger(page, 'plain')).toHaveAttribute('aria-expanded', 'true');
	await expect(log(page)).toHaveText(['plain open browser:reveal']);

	await page.getByRole('link', { name: 'To lockable' }).click();
	await page.waitForTimeout(50);
	await expect(text(page, 'lockable')).toBeHidden();

	// The browser removed `hidden` itself, so check that closing puts it back.
	await trigger(page, 'plain').click();
	await expect(text(page, 'plain')).toBeHidden();
	await page.getByRole('link', { name: 'To plain' }).click();
	await expect(text(page, 'plain')).toBeVisible();
});

test('works before scripts run', async ({ browser }) => {
	const page = await browser.newPage({ javaScriptEnabled: false });
	await page.goto('/collapsible');
	await expect(text(page, 'started')).toBeVisible();
	await expect(text(page, 'plain')).toBeHidden();
	await page.close();
});
