import { expect, test, type Page } from '@playwright/test';

test.beforeEach(async ({ page }) => {
	await page.goto('/native-select', { waitUntil: 'networkidle' });
});

const click = (page: Page, name: string) => page.getByRole('button', { name, exact: true }).click();

test('starts empty with the placeholder, which cannot be chosen', async ({ page }) => {
	const status = page.getByLabel('Status');
	await expect(status.locator('option:checked')).toHaveText('Choose a status');
	await expect(status.locator('option:checked')).toBeDisabled();
	await expect(page.getByTestId('status')).toHaveText('nothing');
	// Without a placeholder it is empty too: the browser does not choose for you.
	await expect(page.getByLabel('Empty')).toHaveValue('');
});

test('binds typed values and tells onvaluechange about them', async ({ page }) => {
	const seats = page.getByLabel('Seats');
	await expect(seats).toHaveValue('5');
	await seats.selectOption('10 seats');
	// A number, not the text that the browser holds.
	await expect(page.getByTestId('seats')).toHaveText('10');
	await expect(page.getByTestId('changes')).toHaveText('[10]');
});

test('follows a value set from outside, also back to nothing', async ({ page }) => {
	const status = page.getByLabel('Status');
	await status.selectOption('Done');
	await expect(page.getByTestId('status')).toHaveText('"done"');
	await expect(status).not.toHaveAttribute('data-placeholder');
	await click(page, 'Clear status');
	await expect(status.locator('option:checked')).toHaveText('Choose a status');
	await expect(status).toHaveAttribute('data-placeholder');
});

test("an option may have the value ''", async ({ page }) => {
	const department = page.getByLabel('Department');
	await department.selectOption('No department');
	await expect(department.locator('option:checked')).toHaveText('No department');
	await expect(department).not.toHaveAttribute('data-placeholder');
	await expect(department.locator('option:checked')).toBeEnabled();
});

test('groups options and disables single ones', async ({ page }) => {
	const department = page.getByLabel('Department');
	await expect(department.locator('optgroup')).toHaveCount(2);
	await expect(department.locator('optgroup[label="Engineering"] > option')).toHaveText([
		'Frontend',
		'Backend'
	]);
	await expect(page.getByLabel('Status').locator('option[value="cancelled"]')).toBeDisabled();
});

test('letters choose an option and pass over disabled ones', async ({ page, browserName }) => {
	// Safari on a Mac opens the system menu instead, which Playwright cannot see.
	test.skip(browserName === 'webkit');
	const status = page.getByLabel('Status');
	await status.focus();
	await page.keyboard.press('d');
	await expect(page.getByTestId('status')).toHaveText('"done"');
	await page.waitForTimeout(1500);
	await page.keyboard.press('c');
	await expect(page.getByTestId('status')).toHaveText('"done"');
});

test('a form is held back while a required one is empty, then sends the values', async ({ page }) => {
	const status = page.getByLabel('Status');
	const missing = () =>
		status.evaluate((element) => (element as HTMLSelectElement).validity.valueMissing);
	expect(await missing()).toBe(true);
	await click(page, 'Send');
	await expect(page.getByTestId('sent')).toHaveText('');
	await expect(status).toBeFocused();

	await status.selectOption('Done');
	expect(await missing()).toBe(false);
	await click(page, 'Send');
	// Neither the empty department nor the disabled region.
	await expect(page.getByTestId('sent')).toHaveText('status=done&seats=5');
});

test('a form reset goes back to the first value without calling onvaluechange', async ({ page }) => {
	const status = page.getByLabel('Status');
	const seats = page.getByLabel('Seats');
	const department = page.getByLabel('Department');
	await status.selectOption('Done');
	await seats.selectOption('10 seats');
	await department.selectOption('Backend');
	await click(page, 'Reset');
	await expect(status.locator('option:checked')).toHaveText('Choose a status');
	await expect(status).toHaveAttribute('data-placeholder');
	await expect(page.getByTestId('status')).toHaveText('nothing');
	await expect(seats).toHaveValue('5');
	await expect(page.getByTestId('seats')).toHaveText('5');
	await expect(page.getByTestId('changes')).toHaveText('[10]');
	await expect(department.locator('option:checked')).toHaveText('Choose a department');
	await expect(department).toHaveAttribute('data-placeholder');
});

test('takes its label, description, error and state from the Field', async ({ page }) => {
	const status = page.getByLabel('Status');
	await expect(status).toHaveAccessibleDescription('Cancelled cannot be chosen.');
	await expect(status).toHaveAttribute('required');
	const plan = page.getByLabel('Plan');
	await expect(plan).toHaveAttribute('aria-invalid', 'true');
	await expect(plan).toHaveAccessibleDescription('Choose a plan.');
	await expect(page.getByLabel('Region')).toBeDisabled();
	await page.getByText('Department', { exact: true }).click();
	await expect(page.getByLabel('Department')).toBeFocused();
});

test('has two heights and takes a class', async ({ page }) => {
	await expect(page.getByLabel('Small')).toHaveCSS('height', '32px');
	await expect(page.getByLabel('Medium')).toHaveCSS('height', '36px');
	await expect(page.getByLabel('Empty')).toHaveClass(/mine/);
});

test('the chevron is at the end of the text direction and lets clicks through', async ({ page }) => {
	const sides = (name: string) =>
		page.getByLabel(name).evaluate((select) => {
			const box = select.getBoundingClientRect();
			const icon = select.parentElement!.querySelector('svg')!.getBoundingClientRect();
			const under = document.elementFromPoint(icon.x + icon.width / 2, icon.y + icon.height / 2);
			const style = getComputedStyle(select);
			return {
				left: Math.round(icon.left - box.left),
				right: Math.round(box.right - icon.right),
				paddingLeft: style.paddingLeft,
				paddingRight: style.paddingRight,
				through: under === select
			};
		});
	await page.getByLabel('Right to left').scrollIntoViewIfNeeded();
	expect(await sides('Medium')).toMatchObject({
		right: 12,
		paddingLeft: '12px',
		paddingRight: '36px',
		through: true
	});
	expect(await sides('Right to left')).toMatchObject({
		left: 12,
		paddingLeft: '36px',
		paddingRight: '12px',
		through: true
	});
});

test('options have their own readable colours in both themes', async ({ page }) => {
	const colours = () =>
		page.getByLabel('Status').evaluate((select) => {
			const probe = document.body.appendChild(document.createElement('i'));
			const token = (name: string) => {
				probe.style.color = `var(--ui-${name})`;
				return getComputedStyle(probe).color;
			};
			const style = getComputedStyle(select.querySelector('option[value="done"]')!);
			const disabled = getComputedStyle(select.querySelector('option[value="cancelled"]')!);
			const result = {
				same:
					style.backgroundColor === token('popover') &&
					style.color === token('popover-foreground') &&
					disabled.color === token('muted-foreground'),
				background: style.backgroundColor
			};
			probe.remove();
			return result;
		});
	await page.emulateMedia({ colorScheme: 'light' });
	const light = await colours();
	await page.emulateMedia({ colorScheme: 'dark' });
	const dark = await colours();
	expect(light.same).toBe(true);
	expect(dark.same).toBe(true);
	expect(dark.background).not.toBe(light.background);
});

test('text is large enough on a phone that iOS does not zoom', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 800 });
	await expect(page.getByLabel('Small')).toHaveCSS('font-size', '16px');
});

test.describe('without JavaScript', () => {
	test.use({ javaScriptEnabled: false });
	test('the server HTML shows the same choice and holds back an empty required one', async ({
		page
	}) => {
		await expect(page.getByLabel('Seats')).toHaveValue('5');
		const status = page.getByLabel('Status');
		await expect(status).toHaveValue('');
		await expect(status.locator('option:checked')).toHaveText('Choose a status');
	});
});
