import { expect, test, type Page } from '@playwright/test';

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const main = (page: Page) => page.getByRole('dialog', { name: 'Main' });
const open = async (page: Page, query = '') => {
	await page.goto(`/popover${query}`, { waitUntil: 'networkidle' });
	await button(page, 'main').click();
	await expect(main(page)).toBeVisible();
};

test('the trigger toggles it and says so', async ({ page }) => {
	await page.goto('/popover', { waitUntil: 'networkidle' });
	const trigger = button(page, 'main');
	await expect(trigger).toHaveAttribute('aria-expanded', 'false');
	await trigger.click();
	await expect(main(page)).toHaveAccessibleDescription('What it is for');
	await expect(trigger).toHaveAttribute('aria-expanded', 'true');
	const id = await main(page).getAttribute('id');
	await expect(trigger).toHaveAttribute('aria-controls', id ?? 'missing');
	await trigger.click();
	await expect(main(page)).toBeHidden();
	await expect(page.locator('output')).toHaveText('1');
});

test.describe('focus on opening', () => {
	test('stay: Tab goes into the popover', async ({ page, browserName }) => {
		await open(page);
		await expect(button(page, 'main')).toBeFocused();
		await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab');
		await expect(button(page, 'close')).toBeFocused();
	});
	test('move', async ({ page }) => {
		await open(page, '?focus=move');
		await expect(main(page)).toBeFocused();
	});
});

test.describe('focus on closing', () => {
	for (const [how, act] of Object.entries({
		'by its own button': (page) => button(page, 'close').click(),
		'by Escape': async (page) => {
			await button(page, 'close').focus();
			await page.keyboard.press('Escape');
		},
		'by unmounting the content': (page) => button(page, 'unmount').click(),
		'after the focused element was removed': async (page) => {
			await button(page, 'remove me').click();
			await expect(button(page, 'remove me')).toHaveCount(0);
			await page.keyboard.press('Escape');
		},
		'together with a nested one': async (page) => {
			await button(page, 'nested').click();
			await button(page, 'close both').click();
		}
	} satisfies Record<string, (page: Page) => Promise<void>>)) {
		test(`goes back to the trigger when closed ${how}`, async ({ page }) => {
			await open(page);
			await act(page);
			await expect(main(page)).toBeHidden();
			await expect(button(page, 'main')).toBeFocused();
			await expect(page.locator('output')).toHaveText('1');
		});
	}

	test('stays where the user moved it', async ({ page }) => {
		await open(page);
		await button(page, 'close').focus();
		await page.getByLabel('outside').click();
		await expect(main(page)).toBeHidden();
		await expect(page.getByLabel('outside')).toBeFocused();
	});
});

test.describe('a click outside', () => {
	test('closes from the top down to the clicked layer', async ({ page }) => {
		await open(page);
		await button(page, 'nested').click();
		await expect(page.getByText('nested content')).toBeVisible();
		await page.getByText('Some text inside').click();
		await expect(page.getByText('nested content')).toBeHidden();
		await expect(main(page)).toBeVisible();
		await page.getByText('Some text on the page').click();
		await expect(main(page)).toBeHidden();
	});
	test('does nothing to one that stays', async ({ page }) => {
		await open(page, '?outside=stay');
		await page.getByText('Some text on the page').click();
		await page.waitForTimeout(100);
		await expect(main(page)).toBeVisible();
		await page.keyboard.press('Escape');
		await expect(main(page)).toBeHidden();
	});
	test('is not one on a part', async ({ page }) => {
		await open(page);
		await page.getByLabel('part').click();
		await page.waitForTimeout(100);
		await expect(main(page)).toBeVisible();
		await page.getByLabel('outside').click();
		await expect(main(page)).toBeHidden();
	});
	test('is not a drag that starts inside', async ({ page }) => {
		await open(page);
		await page.getByText('Some text inside').hover();
		await page.mouse.down();
		await page.getByLabel('outside').hover();
		await page.mouse.up();
		await page.waitForTimeout(100);
		await expect(main(page)).toBeVisible();
	});
	test('on another trigger opens that one with the same click', async ({ page }) => {
		await open(page);
		await button(page, 'other').click();
		await expect(page.getByText('other content')).toBeVisible();
		await expect(main(page)).toBeHidden();
	});
});

test.describe('with dialogs', () => {
	test('a dialog opened from inside goes over it, and focus comes back', async ({ page }) => {
		await open(page);
		await button(page, 'dialog from main').click();
		await expect(page.getByText('dialog content')).toBeVisible();
		await page.keyboard.press('Escape');
		await expect(page.getByText('dialog content')).toBeHidden();
		await expect(main(page)).toBeVisible();
		await expect(button(page, 'dialog from main')).toBeFocused();
	});
	test('a dialog opened from the page closes it', async ({ page }) => {
		await open(page, '?outside=stay');
		await button(page, 'dialog').click();
		await expect(page.getByText('dialog content')).toBeVisible();
		await expect(main(page)).toBeHidden();
	});
	test('content outside the open dialog is refused, as no one could reach it', async ({ page }) => {
		await page.goto('/popover', { waitUntil: 'networkidle' });
		await button(page, 'dialog').click();
		await button(page, 'main from dialog').click();
		await expect(page.locator('#error')).toContainText('Put Popover.Content inside the open dialog');
	});
	test('closing it takes the dialog above with it', async ({ page }) => {
		await open(page, '?outside=stay');
		await button(page, 'close main soon').click();
		await button(page, 'dialog from main').click();
		await expect(page.getByText('dialog content')).toBeVisible();
		await expect(page.getByText('dialog content')).toBeHidden();
		await expect(main(page)).toBeHidden();
		await expect(button(page, 'main')).toBeFocused();
	});
});
