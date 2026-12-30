import { expect, test, type Page } from '@playwright/test';

const save = (page: Page) => page.getByRole('button', { name: /^Sav/ });
const cancel = (page: Page) => page.getByRole('button', { name: 'Cancel' });
const choose = (page: Page, mode: string) => page.getByLabel('Request').selectOption(mode);

const expectPending = (page: Page, pending: boolean) =>
	expect(save(page)).toHaveAttribute('aria-busy', String(pending));

/** Waits longer than a request takes, so that a late or repeated line would be caught. */
async function expectFinalLog(page: Page, lines: string[]) {
	await page.waitForTimeout(600);
	await expect(page.getByRole('listitem')).toHaveText(lines);
}

test.beforeEach(async ({ page }) => {
	await page.goto('/', { waitUntil: 'networkidle' });
});

test('is pending while the Effect runs', async ({ page }) => {
	await expectPending(page, false);
	await save(page).click();
	await expectPending(page, true);
	await expectFinalLog(page, ['started', 'saved']);
	await expectPending(page, false);
});

test('ignores presses while pending, then accepts the next one', async ({ page }) => {
	await save(page).dblclick();
	await expectFinalLog(page, ['started', 'saved']);
	await save(page).press('Enter');
	await expectFinalLog(page, ['started', 'saved', 'started', 'saved']);
});

test('runs the handler for a typed error', async ({ page }) => {
	await choose(page, 'offline');
	await save(page).click();
	await expectFinalLog(page, ['started', 'offline']);
	await expectPending(page, false);
});

test('is not left pending by an Effect that finishes synchronously', async ({ page }) => {
	await choose(page, 'instant');
	await save(page).click();
	await expectPending(page, false);
	await save(page).click();
	await expectFinalLog(page, ['started', 'saved', 'started', 'saved']);
});

test('cancel interrupts without reporting an error', async ({ page }) => {
	const errors: Error[] = [];
	page.on('pageerror', (error) => errors.push(error));
	await save(page).click();
	await cancel(page).click();
	await expectFinalLog(page, ['started', 'interrupted']);
	await expectPending(page, false);
	expect(errors).toEqual([]);
});

test('stays pending until cleanup is done', async ({ page }) => {
	await choose(page, 'slow cleanup');
	await save(page).click();
	await cancel(page).click();
	await page.waitForTimeout(100);
	await expectPending(page, true);
	await expectFinalLog(page, ['started', 'interrupted']);
	await expectPending(page, false);
});

test('destroying the component interrupts the Effect', async ({ page }) => {
	await save(page).click();
	await page.getByLabel('Show button').uncheck();
	await expectFinalLog(page, ['started', 'interrupted']);
});

for (const mode of ['cancels itself', 'hides itself']) {
	test(`an Effect that ${mode} in its synchronous part is interrupted`, async ({ page }) => {
		await choose(page, mode);
		await save(page).click();
		await expectFinalLog(page, ['started', 'interrupted']);
	});
}

test('uninterruptible work outlives the component', async ({ page }) => {
	await choose(page, 'uninterruptible');
	await save(page).click();
	await page.getByLabel('Show button').uncheck();
	await expectFinalLog(page, ['started', 'saved']);
});

test.describe('restart', () => {
	test.beforeEach(({ page }) => page.getByLabel('While pending').selectOption('restart'));

	test('interrupts the earlier Effect, then runs only the latest', async ({ page }) => {
		await save(page).click();
		await save(page).click();
		await save(page).click();
		await expectPending(page, true);
		await expectFinalLog(page, [
			'started',
			'interrupted',
			'started',
			'interrupted',
			'started',
			'saved'
		]);
		await expectPending(page, false);
	});

	test('does not wait for the earlier cleanup, but stays pending for it', async ({ page }) => {
		await choose(page, 'slow cleanup');
		await save(page).click();
		await choose(page, 'instant');
		await save(page).click();
		await expect(page.getByRole('listitem')).toHaveText(['started', 'started', 'saved']);
		await expectPending(page, true);
		await expectFinalLog(page, ['started', 'started', 'saved', 'interrupted']);
		await expectPending(page, false);
	});

	test('an uninterruptible Effect keeps running next to the new one', async ({ page }) => {
		await choose(page, 'uninterruptible');
		await save(page).click();
		await save(page).click();
		await expectFinalLog(page, ['started', 'started', 'saved', 'saved']);
		await expectPending(page, false);
	});

	test('cancel and destroying the component interrupt the latest', async ({ page }) => {
		await save(page).click();
		await save(page).click();
		await cancel(page).click();
		await expectFinalLog(page, ['started', 'interrupted', 'started', 'interrupted']);
		await save(page).click();
		await page.getByLabel('Show button').uncheck();
		await page.waitForTimeout(600);
		await expect(page.getByRole('listitem').last()).toHaveText('interrupted');
	});
});

for (const [mode, message] of [
	['bug', 'bug in the Effect'],
	['throw', 'bug in the handler']
] as const) {
	test(`reports an unexpected error: ${message}`, async ({ page }) => {
		await choose(page, mode);
		const reported = page.waitForEvent('pageerror');
		await save(page).click();
		expect((await reported).message).toBe(message);
		await expectPending(page, false);
	});
}
