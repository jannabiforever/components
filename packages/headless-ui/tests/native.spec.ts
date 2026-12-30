import { expect, test, type Page } from '@playwright/test';

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const log = (page: Page) => page.getByRole('listitem');

test.beforeEach(async ({ page }) => {
	await page.goto('/native', { waitUntil: 'networkidle' });
});

test('a popover opened from a press stays open', async ({ page }) => {
	await button(page, 'Open popover').click();
	await page.waitForTimeout(50);
	await expect(page.getByText('Popover', { exact: true })).toBeVisible();
});

test('native disabling is respected', async ({ page }) => {
	await button(page, 'Disabled').click({ force: true });
	await button(page, 'In disabled fieldset').click({ force: true });
	await page.waitForTimeout(50);
	await expect(log(page)).toHaveCount(0);
});

test.describe('touch', () => {
	test.use({ hasTouch: true });

	test('a press can move focus', async ({ page }) => {
		await button(page, 'Focus the field').tap();
		await page.waitForTimeout(400);
		await expect(page.getByLabel('Field')).toBeFocused();
	});

	test('a prevented touchend is not made up for', async ({ page }) => {
		await button(page, 'Prevented touch').tap();
		await page.waitForTimeout(500);
		await expect(log(page)).toHaveText(['unstopped start']);
	});

	// Around 350 ms, the browser's click and the timer that stands in for it are both due.
	for (const busy of [340, 360, 380, 400, 600]) {
		test(`a tap counts once when the page is busy for ${busy} ms`, async ({ page }) => {
			await page.evaluate((busy) => {
				window.addEventListener('pointerup', () => {
					const end = performance.now() + busy;
					while (performance.now() < end);
				});
			}, busy);
			// Which comes first varies, so one tap could pass by luck.
			for (let i = 0; i < 3; i++) {
				await button(page, 'Plain').tap();
				await page.waitForTimeout(busy + 200);
			}
			await expect(log(page)).toHaveText(Array(3).fill(['plain start', 'plain']).flat());
		});
	}

	test('a stopped click is not made up for', async ({ page }) => {
		await button(page, 'Inside').tap();
		await page.waitForTimeout(500);
		await expect(log(page)).toHaveText(['card start']);
	});
});

test('Enter still presses when native activation moves focus', async ({ page }) => {
	await button(page, 'Open dialog').press('Enter');
	await expect(button(page, 'In dialog')).toBeVisible();
	await expect(log(page)).toHaveText(['dialog start', 'dialog']);
});

for (const how of ['click', 'Enter', 'Space'] as const) {
	test(`preventDefault stops native activation by ${how}`, async ({ page }) => {
		const activate = async (target: ReturnType<typeof button>) =>
			how === 'click' ? target.click() : target.press(how);
		await activate(button(page, 'Prevented submit'));
		await activate(page.getByRole('link', { name: 'Prevented link' }));
		await activate(page.getByLabel('Prevented checkbox'));
		await page.waitForTimeout(50);
		await expect(log(page)).toHaveCount(0);
		await expect(page.getByLabel('Prevented checkbox')).not.toBeChecked();
		expect(page.url()).not.toContain('#followed');
	});
}

test('holding Enter does not press what it moved focus to', async ({ page }) => {
	await button(page, 'Prevented submit').focus();
	await page.keyboard.down('Enter');
	await button(page, 'Open dialog').focus();
	await page.keyboard.down('Enter');
	await page.keyboard.up('Enter');
	await page.waitForTimeout(50);
	await expect(log(page)).toHaveCount(0);
	await expect(button(page, 'In dialog')).toBeHidden();
});

test('typing in a field is not a press', async ({ page }) => {
	await page.getByLabel('Field').press('Space');
	await page.getByLabel('Field').press('Enter');
	await page.waitForTimeout(50);
	await expect(log(page)).toHaveCount(0);
	await expect(page.getByLabel('Field')).toHaveValue(' ');
});

test('a child can keep its click from pressing the parent', async ({ page }) => {
	await button(page, 'Inside').click();
	await page.waitForTimeout(400);
	await expect(log(page)).toHaveText(['card start']);
	await page.getByRole('group', { name: 'Card' }).click({ position: { x: 5, y: 5 } });
	await expect(log(page)).toHaveText(['card start', 'card start', 'card']);
});

test('Enter while the mouse is down presses too', async ({ page }) => {
	const target = button(page, 'Prevented submit');
	await target.hover();
	await page.mouse.down();
	await target.focus();
	await page.keyboard.press('Enter');
	await page.mouse.up();
	await page.waitForTimeout(50);
	// Any click that did not press would have submitted.
	await expect(log(page)).toHaveCount(0);
});

test('holding Enter submits once when the press disables itself', async ({ page }) => {
	await button(page, 'Save').focus();
	for (let i = 0; i < 4; i++) {
		await page.keyboard.down('Enter');
		await page.waitForTimeout(30);
	}
	await page.keyboard.up('Enter');
	await expect(log(page)).toHaveText(['submit']);
});

test('a handler that throws does not stop the others', async ({ page }) => {
	const errors: string[] = [];
	page.on('pageerror', (error) => errors.push(error.message));
	await button(page, 'Throws').evaluate((element: HTMLElement) => element.click());
	await expect(log(page)).toHaveText(['throws end', 'throws']);
	expect(errors).toEqual(['from onpressstart']);
});

test('a click during a mouse hold abandons it and presses', async ({ page }) => {
	await page.goto('/', { waitUntil: 'networkidle' });
	const target = button(page, 'Button');
	await target.hover();
	await page.mouse.down();
	await target.evaluate((element: HTMLElement) => element.click());
	await expect(log(page)).toHaveText([
		'pressstart mouse',
		'pressend mouse abandoned',
		'pressstart virtual',
		'pressend virtual completed',
		'press virtual'
	]);
});
