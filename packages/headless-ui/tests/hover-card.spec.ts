import { expect, test, type Page } from '@playwright/test';

const link = (page: Page, name: string) => page.getByRole('link', { name, exact: true });
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const card = (page: Page, name: string) => page.locator(`[popover][aria-label="About ${name}"]`);
const away = (page: Page) => page.mouse.move(700, 600);
/** Longer than any delay on the page. */
const settle = (page: Page) => page.waitForTimeout(500);
const selected = (page: Page) => page.evaluate(() => String(document.getSelection()));

test.beforeEach(async ({ page }) => {
	await page.goto('/hover-card', { waitUntil: 'networkidle' });
});

async function openByPointer(page: Page, name: string) {
	await link(page, name).hover();
	await expect(card(page, name)).toBeVisible();
}

/** Safari only tabs to links with Alt. */
async function tab(page: Page, browserName: string, shift = '') {
	await page.keyboard.press(`${browserName === 'webkit' ? 'Alt+' : ''}${shift}Tab`);
}

test('shows next to its trigger, and stays while the pointer is on it', async ({ page }) => {
	await openByPointer(page, 'Ada');
	const gap = async () => {
		const from = (await link(page, 'Ada').boundingBox())!;
		return Math.round((await card(page, 'Ada').boundingBox())!.y - (from.y + from.height));
	};
	await expect.poll(gap).toBe(8);
	await card(page, 'Ada').hover();
	await settle(page);
	await expect(card(page, 'Ada')).toBeVisible();
	await away(page);
	await expect(card(page, 'Ada')).toBeHidden();
});

test('renders its content only while open, and only then is it the details', async ({ page }) => {
	await expect(card(page, 'Ada')).toBeEmpty();
	await expect(link(page, 'Ada')).not.toHaveAttribute('aria-details');
	await openByPointer(page, 'Ada');
	const id = await card(page, 'Ada').getAttribute('id');
	await expect(link(page, 'Ada')).toHaveAttribute('aria-details', id!);
	await expect(link(page, 'Ada')).toHaveAccessibleDescription('');
	await expect(page.getByRole('group', { name: 'About Ada' })).toBeVisible();
	await away(page);
	await expect(card(page, 'Ada')).toBeEmpty();
	await expect(link(page, 'Ada')).not.toHaveAttribute('aria-details');
});

test('pressing the trigger follows the link, and closes it', async ({ page }) => {
	await openByPointer(page, 'Ada');
	await link(page, 'Ada').click();
	await expect(page).toHaveURL(/#ada$/);
	await settle(page);
	await expect(card(page, 'Ada')).toBeHidden();
});

test('crossing another trigger on the way does not take the card away', async ({ page }) => {
	await openByPointer(page, 'Ada');
	await link(page, 'Grace').hover();
	await card(page, 'Ada').hover();
	await settle(page);
	await expect(card(page, 'Ada')).toBeVisible();
	await expect(card(page, 'Grace')).toBeHidden();
});

test('touch only follows the link', async ({ browser }) => {
	const context = await browser.newContext({ hasTouch: true });
	const page = await context.newPage();
	await page.goto('/hover-card', { waitUntil: 'networkidle' });
	await link(page, 'Ada').tap();
	await expect(page).toHaveURL(/#ada$/);
	await settle(page);
	await expect(card(page, 'Ada')).toBeHidden();
	await context.close();
});

test('removing the card while open leaves nothing that takes Escape', async ({ page }) => {
	await openByPointer(page, 'Ada');
	await page.getByLabel('Remove').evaluate((input: HTMLInputElement) => input.click());
	await expect(card(page, 'Ada')).toHaveCount(0);
	const taken = await page.evaluate(
		() => !dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', cancelable: true }))
	);
	expect(taken).toBe(false);
	await expect(link(page, 'Ada')).not.toHaveAttribute('aria-details');
});

test.describe('keyboard', () => {
	test('Tab goes through the card and on', async ({ page, browserName }) => {
		await tab(page, browserName);
		await expect(link(page, 'Ada')).toBeFocused();
		await expect(card(page, 'Ada')).toBeVisible();
		await tab(page, browserName);
		await expect(button(page, 'Follow')).toBeFocused();
		await settle(page);
		await expect(card(page, 'Ada')).toBeVisible();
		await tab(page, browserName);
		await expect(link(page, 'Notes')).toBeFocused();
		await tab(page, browserName);
		await expect(link(page, 'Grace')).toBeFocused();
		await expect(card(page, 'Grace')).toBeVisible();
		await expect(card(page, 'Ada')).toBeHidden();
	});

	test('Shift+Tab goes back to the trigger, and the card stays', async ({ page, browserName }) => {
		await tab(page, browserName);
		await tab(page, browserName);
		await expect(button(page, 'Follow')).toBeFocused();
		await tab(page, browserName, 'Shift+');
		await expect(link(page, 'Ada')).toBeFocused();
		await settle(page);
		await expect(card(page, 'Ada')).toBeVisible();
	});

	test('Escape closes it and leaves focus on the trigger', async ({ page, browserName }) => {
		await tab(page, browserName);
		await expect(card(page, 'Ada')).toBeVisible();
		await page.keyboard.press('Escape');
		await expect(card(page, 'Ada')).toBeHidden();
		await expect(link(page, 'Ada')).toBeFocused();
	});

	test('Escape inside gives focus back, and does not open it again', async ({
		page,
		browserName
	}) => {
		await tab(page, browserName);
		await tab(page, browserName);
		await tab(page, browserName);
		await expect(link(page, 'Notes')).toBeFocused();
		await expect(page.locator('[role=tooltip]')).toBeHidden();
		await page.keyboard.press('Escape');
		await expect(link(page, 'Ada')).toBeFocused();
		await settle(page);
		await expect(card(page, 'Ada')).toBeHidden();
		await tab(page, browserName);
		await expect(link(page, 'Grace')).toBeFocused();
		await tab(page, browserName, 'Shift+');
		await expect(card(page, 'Ada')).toBeVisible();
	});
});

test.describe('selecting text', () => {
	async function startSelecting(page: Page) {
		await openByPointer(page, 'Ada');
		await card(page, 'Ada').hover();
		const text = (await page.getByText('Wrote the first program.').boundingBox())!;
		const y = text.y + text.height / 2;
		await page.mouse.move(text.x + 2, y);
		await page.mouse.down();
		await page.mouse.move(text.x + 60, y, { steps: 4 });
	}

	test('keeps it open after the pointer left, until a click elsewhere', async ({ page }) => {
		await startSelecting(page);
		await page.mouse.up();
		await away(page);
		await settle(page);
		await expect(card(page, 'Ada')).toBeVisible();
		expect(await selected(page)).toContain('Wrote');
		await page.mouse.click(700, 600);
		await expect(card(page, 'Ada')).toBeHidden();
	});

	test('keeps it open while the pointer drags outside', async ({ page }) => {
		await startSelecting(page);
		await page.mouse.move(700, 600, { steps: 4 });
		await settle(page);
		await expect(card(page, 'Ada')).toBeVisible();
		await page.mouse.up();
		await settle(page);
		await expect(card(page, 'Ada')).toBeVisible();
	});

	test('a click inside ends the selection, and then it closes as usual', async ({ page }) => {
		await startSelecting(page);
		await page.mouse.up();
		await away(page);
		await settle(page);
		await page.getByText('Wrote the first program.').click();
		await expect.poll(() => selected(page)).toBe('');
		await settle(page);
		await expect(card(page, 'Ada')).toBeVisible();
		await away(page);
		await expect(card(page, 'Ada')).toBeHidden();
	});

	test('Escape still closes it', async ({ page }) => {
		await startSelecting(page);
		await page.mouse.up();
		await away(page);
		await settle(page);
		await page.keyboard.press('Escape');
		await expect(card(page, 'Ada')).toBeHidden();
	});
});

test.describe('with other layers', () => {
	test('Escape closes a tooltip inside first, then the card', async ({ page }) => {
		await openByPointer(page, 'Ada');
		await button(page, 'Follow').hover();
		const tooltip = page.locator('[role=tooltip]', { hasText: 'Get her news' });
		await expect(tooltip).toBeVisible();
		await tooltip.hover();
		await settle(page);
		await expect(card(page, 'Ada')).toBeVisible();
		await page.keyboard.press('Escape');
		await expect(tooltip).toBeHidden();
		await expect(card(page, 'Ada')).toBeVisible();
		await page.keyboard.press('Escape');
		await expect(card(page, 'Ada')).toBeHidden();
	});

	test('in a dialog, Escape closes only the card', async ({ page, browserName }) => {
		const dialog = page.getByRole('dialog', { name: 'Dialog' });
		await button(page, 'Dialog').click();
		await expect(button(page, 'Close')).toBeFocused();
		await tab(page, browserName);
		await expect(card(page, 'Alan')).toBeVisible();
		await tab(page, browserName);
		await expect(link(page, 'Machine')).toBeFocused();
		await page.keyboard.press('Escape');
		await expect(card(page, 'Alan')).toBeHidden();
		await expect(link(page, 'Alan')).toBeFocused();
		await expect(dialog).toBeVisible();
		await page.keyboard.press('Escape');
		await expect(dialog).toBeHidden();
	});
});
