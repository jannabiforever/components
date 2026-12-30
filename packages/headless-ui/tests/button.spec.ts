import { expect, test, type Page } from '@playwright/test';

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });

/** Waits first, so that a late or repeated action would be caught. */
async function expectLog(page: Page, lines: string[]) {
	await page.waitForTimeout(50);
	await expect(page.getByRole('listitem')).toHaveText(lines);
}

test.beforeEach(async ({ page }) => {
	await page.goto('/button', { waitUntil: 'networkidle' });
});

test('reports a press, and passes attachments on', async ({ page }) => {
	await button(page, 'Save').click();
	await expectLog(page, ['down', 'up', 'press mouse']);
	await expect(button(page, 'Save')).toHaveAttribute('data-attached');
});

test('looks pressed only while held on the button', async ({ page }) => {
	const save = button(page, 'Save');
	await expect(save).not.toHaveAttribute('data-pressed');
	await save.hover();
	await page.mouse.down();
	await expect(save).toHaveAttribute('data-pressed');
	await page.mouse.move(600, 600);
	await expect(save).not.toHaveAttribute('data-pressed');
	await page.mouse.up();
	await expectLog(page, ['down', 'up']);
});

test('Enter presses at once, so nothing stays pressed', async ({ page }) => {
	const save = button(page, 'Save');
	await save.focus();
	await page.keyboard.down('Enter');
	await expect(save).not.toHaveAttribute('data-pressed');
	await expectLog(page, ['down', 'press keyboard', 'up']);
	await page.keyboard.up('Enter');
	await expectLog(page, ['down', 'press keyboard', 'up']);
});

test('stops looking pressed when disabled while held', async ({ page }) => {
	const save = button(page, 'Save');
	await save.focus();
	await page.keyboard.down(' ');
	await expect(save).toHaveAttribute('data-pressed');
	await page.getByLabel('Disable Save').evaluate((input: HTMLInputElement) => input.click());
	await expect(save).toBeDisabled();
	await expect(save).not.toHaveAttribute('data-pressed');
	await page.keyboard.up(' ');
	await expectLog(page, ['down', 'up']);
});

test('ignores presses while disabled', async ({ page }) => {
	await button(page, 'Disabled').click({ force: true });
	await expectLog(page, []);
});

test('does not submit a form unless asked', async ({ page }) => {
	await expect(button(page, 'Plain')).toHaveAttribute('type', 'button');
	await button(page, 'Plain').click();
	await expectLog(page, ['plain']);
});

test('submits and resets when asked', async ({ page }) => {
	await button(page, 'Submit').click();
	await button(page, 'Reset').click();
	await button(page, 'Prevented').click();
	await expectLog(page, ['submit', 'reset']);
});

test('Enter in a field uses the submit button', async ({ page }) => {
	await page.getByLabel('Name').press('Enter');
	await expectLog(page, ['submit']);
});

test('keeps native attributes working', async ({ page }) => {
	await button(page, 'Toggle popover').click();
	await expect(page.locator('#popover')).toBeVisible();
	await button(page, 'Toggle popover').click();
	await expect(page.locator('#popover')).toBeHidden();
});
