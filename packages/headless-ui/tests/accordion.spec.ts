import { expect, test, type Page } from '@playwright/test';

const trigger = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const text = (page: Page, name: string) => page.getByText(`Text of ${name}`, { exact: true });
const log = (page: Page) => page.getByRole('listitem');

test.beforeEach(async ({ page }) => {
	await page.goto('/accordion', { waitUntil: 'networkidle' });
});

test('single opens one at a time and can close it', async ({ page }) => {
	await trigger(page, 'one-a').click();
	await expect(text(page, 'one-a')).toBeVisible();
	await trigger(page, 'one-b').click();
	await expect(text(page, 'one-a')).toBeHidden();
	await expect(text(page, 'one-b')).toBeVisible();
	await trigger(page, 'one-b').click();
	await expect(text(page, 'one-b')).toBeHidden();
	await expect(log(page)).toHaveText([
		'"one-a" user:press',
		'"one-b" user:press',
		'nothing user:press'
	]);
});

test('singleRequired keeps one open', async ({ page }) => {
	await expect(trigger(page, 'always-a')).toHaveAttribute('aria-disabled', 'true');
	await trigger(page, 'always-a').focus();
	await page.keyboard.press('Enter');
	await expect(text(page, 'always-a')).toBeVisible();
	await expect(log(page)).toHaveCount(0);

	await trigger(page, 'always-b').click();
	await expect(text(page, 'always-a')).toBeHidden();
	await expect(text(page, 'always-b')).toBeVisible();
	await expect(trigger(page, 'always-a')).not.toHaveAttribute('aria-disabled');
	await expect(trigger(page, 'always-b')).toHaveAttribute('aria-disabled', 'true');
});

test('multiple opens and closes each item alone', async ({ page }) => {
	await trigger(page, 'many-b').click();
	await trigger(page, 'many-a').click();
	await expect(text(page, 'many-a')).toBeVisible();
	await expect(text(page, 'many-b')).toBeVisible();
	await trigger(page, 'many-b').click();
	await expect(text(page, 'many-a')).toBeVisible();
	await expect(text(page, 'many-b')).toBeHidden();
});

for (const key of ['Enter', 'Space']) {
	test(`${key} opens and closes`, async ({ page }) => {
		await trigger(page, 'one-a').press(key);
		await expect(trigger(page, 'one-a')).toHaveAttribute('aria-expanded', 'true');
		await trigger(page, 'one-a').press(key);
		await expect(trigger(page, 'one-a')).toHaveAttribute('aria-expanded', 'false');
	});
}

test('disabled items ignore the user but not the app', async ({ page }) => {
	await expect(trigger(page, 'one-off')).toBeDisabled();
	await trigger(page, 'one-off').click({ force: true });
	await expect(text(page, 'one-off')).toBeHidden();
	await page.getByRole('button', { name: 'Open one-off' }).click();
	await expect(text(page, 'one-off')).toBeVisible();
	await expect(text(page, 'many-off')).toBeVisible();
	await expect(log(page)).toHaveCount(0);
});

test('a panel is named by its trigger, inside the chosen heading', async ({ page }) => {
	await trigger(page, 'many-a').click();
	await expect(page.getByRole('region', { name: 'many-a' })).toBeVisible();
	await expect(page.getByRole('heading', { name: 'many-a', level: 4 })).toBeVisible();
	const panel = await page.getByRole('region', { name: 'many-a' }).getAttribute('id');
	await expect(trigger(page, 'many-a')).toHaveAttribute('aria-controls', panel ?? '');
});

test('closed content is out of the tab order', async ({ page }) => {
	await trigger(page, 'one-a').focus();
	await page.keyboard.press('Tab');
	await expect(trigger(page, 'one-b')).toBeFocused();
	await trigger(page, 'one-a').press('Enter');
	await page.keyboard.press('Tab');
	await expect(page.getByLabel('Field')).toBeFocused();
});

test('the browser can reveal closed content, except in a disabled item', async ({ page }) => {
	const supported = await page.evaluate(() => 'onbeforematch' in document.body);
	test.skip(!supported, 'This browser has no hidden="until-found"');

	await trigger(page, 'one-a').click();
	// A link to content in the panel fires the same event as find in page.
	await page.getByRole('link', { name: 'To one-b' }).click();
	await expect(text(page, 'one-b')).toBeVisible();
	await expect(text(page, 'one-a')).toBeHidden();
	await expect(trigger(page, 'one-b')).toHaveAttribute('aria-expanded', 'true');
	await expect(log(page)).toHaveText(['"one-a" user:press', '"one-b" browser:reveal']);

	await page.getByRole('link', { name: 'To one-off' }).click();
	await page.waitForTimeout(50);
	await expect(text(page, 'one-off')).toBeHidden();

	// The browser removed `hidden` itself, so check that closing puts it back.
	await trigger(page, 'one-b').click();
	await expect(text(page, 'one-b')).toBeHidden();
	await page.evaluate(() => (location.hash = ''));
	await page.getByRole('link', { name: 'To one-b' }).click();
	await expect(text(page, 'one-b')).toBeVisible();
});

test('works before scripts run', async ({ browser }) => {
	const page = await browser.newPage({ javaScriptEnabled: false });
	await page.goto('/accordion');
	await expect(text(page, 'always-a')).toBeVisible();
	await expect(text(page, 'one-a')).toBeHidden();
	await page.close();
});
