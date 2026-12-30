import { expect, test, type Page } from '@playwright/test';

const popover = (page: Page) => page.locator('[popover]:popover-open');
const day = (page: Page, date: string) =>
	popover(page).locator(`[data-date="${date}"]:not([data-outside])`);
const field = (page: Page) => page.getByRole('textbox', { name: '구독 시작일' });

test.beforeEach(({ page }) => page.goto('/date-picker', { waitUntil: 'networkidle' }).then(() => {}));

test('opens on today, picks with the keyboard, and gives focus back', async ({ page }) => {
	const trigger = page.getByRole('button', { name: '날짜 선택', exact: true }).first();
	await trigger.focus();
	await page.keyboard.press('Enter');
	await expect(popover(page)).toHaveRole('dialog');
	await expect(day(page, '2026-12-30')).toBeFocused();
	await page.keyboard.press('ArrowRight');
	await page.keyboard.press('Space');
	await expect(popover(page)).toHaveCount(0);
	const filled = page.getByRole('button', { name: '2026년 12월 31일' }).first();
	await expect(filled).toBeFocused();
	await expect(page.getByTestId('basic')).toHaveText('2026-12-31');

	await page.keyboard.press('Enter');
	await expect(day(page, '2026-12-31')).toBeFocused();
	await page.keyboard.press('Escape');
	await expect(popover(page)).toHaveCount(0);
	await expect(filled).toBeFocused();
});

test('closes when the selected day, or a day of another month, is picked', async ({ page }) => {
	const errors: Error[] = [];
	page.on('pageerror', (error) => errors.push(error));
	const trigger = page.locator('section', { hasText: 'Basic' }).getByRole('button');
	for (const date of ['2026-12-10', '2026-12-10', '2026-11-30']) {
		await trigger.click();
		await popover(page).locator(`[data-date="${date}"]`).click();
		await expect(popover(page)).toHaveCount(0);
		await expect(page.getByTestId('basic')).toHaveText(date);
	}
	await expect(trigger).toBeFocused();
	expect(errors).toEqual([]);
});

test('a range is a value only with both ends', async ({ page }) => {
	const trigger = page.locator('#range');
	const value = page.getByTestId('range');
	const before = '{"name":"complete","start":"2026-12-20","end":"2027-01-09"}';
	await expect(trigger).toHaveText(/December 20, 2026\s–\sJanuary 9, 2027/);
	await trigger.click();
	await day(page, '2026-12-28').click();
	await expect(trigger).toHaveText('December 28, 2026 – …');
	await expect(value).toHaveText(before);
	await page.keyboard.press('Escape');
	await expect(trigger).toHaveText(/December 20, 2026/);

	await trigger.click();
	await day(page, '2027-01-05').click();
	await day(page, '2026-12-28').click();
	await expect(popover(page)).toHaveCount(0);
	await expect(value).toHaveText('{"name":"complete","start":"2026-12-28","end":"2027-01-05"}');
});

test('a birthday: named by its label, and menus to jump far', async ({ page }) => {
	await page.getByText('생년월일').click();
	const trigger = page.getByRole('button', { name: '생년월일 날짜 선택' });
	await expect(trigger).toBeFocused();
	await expect(popover(page)).toHaveCount(0);
	await trigger.click();
	await expect(page.getByRole('dialog', { name: '생년월일 날짜 선택' })).toBeVisible();
	await expect(popover(page).getByRole('grid', { name: '2000년 1월' })).toBeVisible();
	await popover(page).getByLabel('년', { exact: true }).selectOption({ label: '1994년' });
	await day(page, '1994-01-17').click();
	await expect(page.getByTestId('birth')).toHaveText('1994-01-17');
});

test('typing sets the value, and is written out on leaving', async ({ page }) => {
	const value = page.getByTestId('typed');
	await expect(field(page)).toHaveValue('2026년 12월 24일');
	await field(page).fill('2026.12.3');
	await expect(value).toHaveText('2026-12-03');
	await field(page).press('1');
	await expect(value).toHaveText('2026-12-31');
	await expect(field(page)).toHaveValue('2026.12.31');
	await field(page).blur();
	await expect(field(page)).toHaveValue('2026년 12월 31일');
});

test('a wrong text is marked after leaving, with its reason', async ({ page }) => {
	const value = page.getByTestId('typed');
	const cases = [
		['언젠가', '날짜로 읽을 수 없어요. 예: 2026-12-30'],
		['2026-11-30', '2026년 12월 1일부터 고를 수 있어요.'],
		['2028-01-01', '2027년 12월 31일까지 고를 수 있어요.'],
		['2026-12-25', '크리스마스에는 쉬어요.']
	] as const;
	for (const [text, message] of cases) {
		await field(page).fill(text);
		await expect(value).toHaveText('none');
		await expect(field(page)).not.toHaveAttribute('aria-invalid');
		await field(page).blur();
		await expect(field(page)).toHaveAttribute('aria-invalid', 'true');
		await expect(field(page)).toHaveAccessibleDescription(message);
		await expect(field(page)).toHaveValue(text);
	}
	await page.getByRole('button', { name: '오늘로' }).click();
	await expect(field(page)).toHaveValue('2026년 12월 30일');
	await expect(field(page)).not.toHaveAttribute('aria-invalid');
});

test('arrow down opens the calendar from the text field', async ({ page }) => {
	await field(page).focus();
	await page.keyboard.press('ArrowDown');
	await expect(page.getByRole('dialog', { name: '달력 열기' })).toBeVisible();
	await expect(day(page, '2026-12-24')).toBeFocused();
	await page.keyboard.press('ArrowDown');
	await page.keyboard.press('Enter');
	await expect(field(page)).toBeFocused();
	await expect(field(page)).toHaveValue('2026년 12월 31일');
});

test('the app can read more words', async ({ page }) => {
	const input = page.getByRole('textbox', { name: '말로 쓰기' });
	await input.fill('내일');
	await expect(page.getByTestId('words')).toHaveText('2026-12-31');
	await input.blur();
	await expect(input).toHaveValue('2026년 12월 31일');
});

test('forms: submits plain dates, holds back a wrong text, and resets', async ({ page }) => {
	const form = page.locator('form');
	const submitted = page.getByTestId('submitted');
	const submit = page.getByRole('button', { name: 'Submit' });
	const start = page.getByRole('textbox', { name: 'Start' });
	await submit.click();
	await expect(submitted).toHaveText('due=2026-12-31&from=&to=&start=2026-12-24');

	await form.getByRole('button', { name: 'December 31, 2026' }).click();
	await day(page, '2026-12-08').click();
	await start.fill('12/9/2026');
	await submit.click();
	await expect(submitted).toHaveText('due=2026-12-08&from=&to=&start=2026-12-09');

	await start.fill('whenever');
	await submit.click();
	await expect(submitted).toHaveText('due=2026-12-08&from=&to=&start=2026-12-09');
	expect(await start.evaluate((node: HTMLInputElement) => node.validationMessage)).toContain('날짜');

	// By keyboard: the click after a refused submit may only close the browser's message, as in Firefox.
	await page.getByRole('button', { name: 'Reset' }).press('Enter');
	await expect(start).toHaveValue('December 24, 2026');
	await submit.click();
	await expect(submitted).toHaveText('due=2026-12-31&from=&to=&start=2026-12-24');
	// The same again without any change, because the browser empties the field by itself.
	await page.getByRole('button', { name: 'Reset' }).click();
	await expect(start).toHaveValue('December 24, 2026');
});

test('can stay open, and clear the day', async ({ page }) => {
	const trigger = page.getByRole('button', { name: 'Stays open' });
	await trigger.click();
	await day(page, '2026-12-08').click();
	await expect(day(page, '2026-12-08')).toHaveAttribute('aria-selected', 'true');
	await day(page, '2026-12-08').click();
	await expect(day(page, '2026-12-08')).toHaveAttribute('aria-selected', 'false');
	await expect(trigger).toBeVisible();
	await page.getByRole('heading', { name: 'Date Picker' }).click();
	await expect(popover(page)).toHaveCount(0);
});

test('inside a dialog, Escape closes the calendar first', async ({ page }) => {
	await page.getByRole('button', { name: 'Open dialog' }).click();
	const dialog = page.getByRole('dialog', { name: 'Move the meeting' });
	await dialog.getByRole('button', { name: 'New date' }).click();
	await expect(day(page, '2026-12-30')).toBeFocused();
	await page.keyboard.press('Escape');
	await expect(popover(page)).toHaveCount(0);
	await expect(dialog).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(dialog).toBeHidden();
});

test('right to left: starts at the right edge of its button', async ({ page }) => {
	const trigger = page.locator('[dir="rtl"]').getByRole('button').first();
	await trigger.click();
	const right = async (locator: typeof trigger) => {
		const box = await locator.boundingBox();
		return box ? box.x + box.width : 0;
	};
	await expect.poll(async () => (await right(popover(page))) - (await right(trigger))).toBeCloseTo(0, 0);
	await expect(day(page, '2026-12-30')).toBeFocused();
	await page.keyboard.press('ArrowRight');
	await expect(day(page, '2026-12-29')).toBeFocused();
});
