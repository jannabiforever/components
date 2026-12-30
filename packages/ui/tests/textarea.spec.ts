import { expect, test, type Locator } from '@playwright/test';

test.beforeEach(async ({ page }) => {
	await page.goto('/textarea', { waitUntil: 'networkidle' });
});

const height = (area: Locator) => area.evaluate((element) => element.getBoundingClientRect().height);
const lines = (count: number) => Array.from({ length: count }, (_, i) => `Line ${i + 1}`).join('\n');
// 14px text on 21px lines, inside 8px padding and a 1px border.
const rows = (count: number) => count * 21 + 18;

test('grows and shrinks with the text, between rows and maxRows', async ({ page }) => {
	const bio = page.getByLabel('Bio');
	expect(await height(bio)).toBeCloseTo(rows(2), 0);
	await bio.fill(lines(4));
	expect(await height(bio)).toBeCloseTo(rows(4), 0);
	await bio.fill(lines(20));
	expect(await height(bio)).toBeCloseTo(rows(6), 0);
	expect(await bio.evaluate((element) => element.scrollHeight > element.clientHeight)).toBe(true);
	await bio.fill('');
	expect(await height(bio)).toBeCloseTo(rows(2), 0);
	await expect(bio).toHaveCSS('resize', 'none');
});

test('grows without a limit when maxRows is not set', async ({ page }) => {
	const feedback = page.getByLabel('Feedback');
	await feedback.fill(lines(30));
	expect(await height(feedback)).toBeCloseTo(rows(30), 0);
});

test('a long word wraps instead of widening it', async ({ page }) => {
	const bio = page.getByLabel('Bio');
	const width = () => bio.evaluate((element) => element.getBoundingClientRect().width);
	const before = await width();
	await bio.fill('a'.repeat(300));
	expect(await width()).toBe(before);
});

test('drag and fixed keep their height while typing', async ({ page }) => {
	for (const [name, resize] of [
		['Notes', 'vertical'],
		['Address', 'none']
	] as const) {
		const area = page.getByLabel(name);
		const before = await height(area);
		expect(before).toBeCloseTo(rows(3), 0);
		await area.fill(lines(10));
		expect(await height(area)).toBe(before);
		await expect(area).toHaveCSS('resize', resize);
	}
});

test('the handle makes a drag textarea taller, never shorter than rows', async ({ page }) => {
	const notes = page.getByLabel('Notes');
	const drag = async (by: number) => {
		const box = (await notes.boundingBox())!;
		const x = box.x + box.width - 5;
		const y = box.y + box.height - 5;
		await page.mouse.move(x, y);
		await page.mouse.down();
		await page.mouse.move(x, y + by, { steps: 5 });
		await page.mouse.up();
	};
	await drag(60);
	expect(await height(notes)).toBeCloseTo(rows(3) + 60, 0);
	await drag(-110);
	expect(await height(notes)).toBeCloseTo(rows(3), 0);
});

test('takes its label, description, error and state from the Field', async ({ page }) => {
	await expect(page.getByLabel('Bio')).toHaveAccessibleDescription(
		'Grows with the text, up to 6 lines.'
	);
	const feedback = page.getByLabel('Feedback');
	await expect(feedback).toHaveAttribute('aria-invalid', 'true');
	await expect(feedback).toHaveAttribute('required');
	await expect(feedback).toHaveAccessibleDescription('Use at least 10 characters.');
	await feedback.fill('Long enough now');
	await expect(feedback).not.toHaveAttribute('aria-invalid');
	await expect(page.getByLabel('Locked')).toBeDisabled();
});

test('binds its value, and a form reset goes back to defaultValue', async ({ page }) => {
	const message = page.getByRole('textbox', { name: 'Message' });
	await expect(message).toHaveValue('Hi');
	await expect(message).toHaveClass(/mine/);
	await message.fill('Changed');
	await expect(page.locator('output')).toHaveText('Changed');
	await page.getByRole('button', { name: 'Reset' }).click();
	await expect(message).toHaveValue('Hi');
	await expect(page.locator('output')).toHaveText('Hi');
});

test('text is large enough on a phone that iOS does not zoom', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 800 });
	await expect(page.getByLabel('Bio')).toHaveCSS('font-size', '16px');
});
