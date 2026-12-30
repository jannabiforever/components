import { expect, test, type Page } from '@playwright/test';

const project = (page: Page) => page.getByRole('form', { name: 'Project' });
const feedback = (page: Page) => page.getByRole('form', { name: 'Feedback' });
const button = (page: Page, name: string) => project(page).getByRole('button', { name, exact: true });
const progress = (page: Page) => project(page).getByRole('progressbar');
const title = (page: Page) => project(page).locator('legend');
const error = (page: Page) => project(page).locator('.error');

test.beforeEach(async ({ page }) => {
	await page.goto('/questionnaire', { waitUntil: 'networkidle' });
});

test('goes through every question and sends typed answers and form data', async ({ page }) => {
	await expect(progress(page)).toHaveText('Question 1 of 3');
	await expect(button(page, 'Previous')).toHaveCount(0);
	await expect(button(page, 'Skip')).toHaveCount(0);
	await expect(button(page, 'Submit')).toHaveCount(0);
	await project(page).getByText('Node.js').click();
	await button(page, 'Next').click();

	await expect(title(page)).toHaveText('Which tools do you want?');
	await expect(project(page).getByRole('group')).toBeFocused();
	await project(page).getByLabel('Tests').check();
	await project(page).getByLabel('Database').check();
	await expect(progress(page)).toHaveText('Question 2 of 4');
	await project(page).getByLabel('Another tool').fill(' Formatter ');
	await button(page, 'Next').click();

	await project(page).getByLabel('SQLite').check();
	await button(page, 'Next').click();
	await expect(button(page, 'Next')).toHaveCount(0);
	await project(page).getByLabel('Your notes').fill('None');
	await button(page, 'Submit').click();
	await expect(page.getByTestId('answers')).toHaveText(
		'{"runtime":"node","tools":["database","tests",{"text":"Formatter"}],"database":"sqlite","notes":"None"}'
	);
	await expect(page.getByTestId('entries')).toHaveText(
		'[["runtime","node"],["tools","database"],["tools","tests"],["tools","Formatter"],["database","sqlite"],["notes","None"]]'
	);
});

test('a failed check shows the error and focuses the first answer', async ({ page }) => {
	await button(page, 'Next').click();
	const group = project(page).getByRole('radiogroup', { name: 'Where will it run?' });
	await expect(group).toHaveAttribute('aria-invalid', 'true');
	await expect(group).toHaveAttribute('aria-required', 'true');
	await expect(group).toHaveAccessibleDescription(
		'You can change this later. Answer this question to go on.'
	);
	await expect(project(page).getByRole('radio', { name: 'Node.js' })).toBeFocused();
	await page.keyboard.press('Space');
	await expect(error(page)).toHaveCount(0);
	await button(page, 'Next').click();
	await button(page, 'Next').click();
	await expect(error(page)).toHaveText('Answer or skip this question to go on.');
	await expect(project(page).getByRole('checkbox', { name: 'Database' })).toBeFocused();
});

test('submitting goes to the first question without an answer, and nothing is sent', async ({
	page
}) => {
	await project(page).evaluate((form: HTMLFormElement) => {
		form.addEventListener('submit', () => (document.title = 'sent'));
	});
	await project(page).getByLabel('Node.js').check();
	await button(page, 'Next').click();
	await project(page).getByLabel('Database').check();
	await button(page, 'Next').click();
	await project(page).getByLabel('SQLite').check();
	await button(page, 'Next').click();
	await button(page, 'Previous').click();
	await button(page, 'Previous').click();
	await project(page).getByLabel('Database').uncheck();
	await project(page).evaluate((form: HTMLFormElement) => form.requestSubmit());
	await expect(title(page)).toHaveText('Which tools do you want?');
	await expect(project(page).getByRole('checkbox', { name: 'Database' })).toBeFocused();
	expect(await page.title()).not.toBe('sent');
});

test('skipped and disabled questions are not sent', async ({ page }) => {
	await project(page).getByLabel('Edge').check();
	await button(page, 'Next').click();
	await project(page).getByLabel('Tests').check();
	await button(page, 'Skip').click();
	await expect(title(page)).toHaveText('Anything else?');
	await button(page, 'Previous').click();
	await expect(project(page).getByRole('status')).toHaveText('Skipped');
	await expect(project(page).getByLabel('Tests')).not.toBeChecked();
	await button(page, 'Next').click();
	await button(page, 'Skip').click();
	await expect(button(page, 'Submit')).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(page.getByTestId('entries')).toHaveText('[["runtime","edge"]]');
	await expect(page.getByTestId('answers')).toHaveText('{"runtime":"edge"}');
});

test('text and a single choice replace each other', async ({ page }) => {
	const node = project(page).getByRole('radio', { name: 'Node.js' });
	const other = project(page).getByLabel('Somewhere else');
	await node.check();
	await other.pressSequentially('a b');
	await expect(other).toHaveValue('a b');
	await expect(node).not.toBeChecked();
	await node.check();
	await expect(other).toHaveValue('');
});

test('works with the keyboard alone', async ({ page }) => {
	const node = project(page).getByRole('radio', { name: 'Node.js' });
	await node.focus();
	await page.keyboard.press('Enter');
	await expect(progress(page)).toHaveText('Question 1 of 3');
	await expect(error(page)).toHaveCount(0);
	// The disabled choice is passed over, by the arrow key and by the letters.
	await page.keyboard.press('Space');
	await page.keyboard.press('ArrowDown');
	await expect(project(page).getByRole('radio', { name: 'Edge' })).toBeChecked();
	await page.keyboard.press('a');
	await expect(node).toBeChecked();
	await expect(node).toBeFocused();
	await expect(progress(page)).toHaveText('Question 1 of 3');
	await page.keyboard.press('ArrowRight');
	await expect(progress(page)).toHaveText('Question 1 of 3');
	await page.keyboard.press('a');
	await page.keyboard.press('Enter');
	await expect(progress(page)).toHaveText('Question 2 of 3');

	// Not answered, so only back.
	await page.keyboard.press('ArrowRight');
	await expect(progress(page)).toHaveText('Question 2 of 3');
	await page.keyboard.press('ArrowLeft');
	await expect(progress(page)).toHaveText('Question 1 of 3');
	await page.keyboard.press('ArrowRight');
	await page.keyboard.press('b');
	await expect(project(page).getByLabel('Tests')).toBeChecked();
	await page.keyboard.press('b');
	await expect(project(page).getByLabel('Tests')).not.toBeChecked();
	await page.keyboard.press('b');
	await page.keyboard.press('ArrowRight');

	await expect(title(page)).toHaveText('Anything else?');
	await page.keyboard.press('ControlOrMeta+Enter');
	const notes = project(page).getByLabel('Your notes');
	await expect(notes).toBeFocused();
	await expect(notes).toHaveAttribute('aria-invalid', 'true');
	await page.keyboard.type('ab');
	await page.keyboard.press('ArrowLeft');
	await expect(notes).toHaveValue('ab');
	await expect(title(page)).toHaveText('Anything else?');
	await page.keyboard.press('Enter');
	await expect(page.getByTestId('answers')).toHaveText(
		'{"runtime":"node","tools":["tests"],"notes":"ab"}'
	);
});

test('shortcuts are announced, and work on a layout without A to Z', async ({ page }) => {
	const node = project(page).getByRole('radio', { name: 'Node.js' });
	const edge = project(page).getByRole('radio', { name: 'Edge' });
	await expect(node).toHaveAttribute('aria-keyshortcuts', 'A');
	await expect(edge).toHaveAttribute('aria-keyshortcuts', 'B');
	await expect(edge).toHaveAccessibleDescription('Close to every visitor');
	await expect(project(page).getByRole('radio', { name: 'Mainframe' })).not.toHaveAttribute(
		'aria-keyshortcuts'
	);
	await node.dispatchEvent('keydown', { key: 'ㅠ', code: 'KeyB', bubbles: true });
	await expect(edge).toBeChecked();
});

test('Enter that ends a composition does not go on', async ({ page }) => {
	const other = project(page).getByLabel('Somewhere else');
	await other.fill('한');
	await other.dispatchEvent('keydown', { key: 'Enter', isComposing: true });
	await expect(progress(page)).toHaveText('Question 1 of 3');
});

test('the app can go back to a question and show its own error', async ({ page }) => {
	await project(page).getByLabel('Somewhere else').fill('moon');
	await button(page, 'Next').click();
	await button(page, 'Skip').click();
	await button(page, 'Skip').click();
	await page.keyboard.press('Enter');
	await expect(title(page)).toHaveText('Where will it run?');
	await expect(error(page)).toHaveText('We do not deliver there.');
	await expect(project(page).getByRole('radiogroup')).toBeFocused();
});

test('right to left: arrows swap, saved answers count, and Skip can keep the answer', async ({
	page
}) => {
	const form = feedback(page);
	const talks = form.getByRole('checkbox', { name: 'العروض' });
	await expect(form.getByRole('progressbar')).toHaveText('السؤال 2 من 2');
	await expect(talks).toBeChecked();
	await talks.focus();
	await page.keyboard.press('ArrowRight');
	await expect(form.getByRole('progressbar')).toHaveText('السؤال 1 من 2');

	const good = form.getByRole('radio', { name: 'مناسبة' });
	await form.getByRole('button', { name: 'تخطٍّ' }).click();
	await page.keyboard.press('ArrowRight');
	await expect(form.getByRole('status')).toHaveText('تم التخطي');
	await expect(good).toBeChecked();
	const entries = () =>
		form.evaluate((form: HTMLFormElement) => [...new FormData(form)].map(([name]) => name));
	expect(await entries()).toEqual(['topics']);
	await good.click();
	await expect(form.getByRole('status')).toHaveText('');
	expect(await entries()).toEqual(['pace', 'topics']);

	await page.keyboard.press('Enter');
	await page.keyboard.press('2');
	await expect(form.getByRole('checkbox', { name: 'الناس' })).toBeChecked();
	await form.getByRole('textbox').fill('x');
	await expect(talks).not.toBeChecked();
});

test('reset goes back to the start', async ({ page }) => {
	const form = feedback(page);
	const talks = form.getByRole('checkbox', { name: 'العروض' });
	await form.getByRole('textbox').fill('x');
	await page.getByRole('button', { name: 'Reset' }).click();
	await expect(talks).toBeChecked();
	await expect(form.getByRole('textbox')).toHaveValue('');
	await talks.uncheck();
	await form.getByRole('button', { name: 'السابق' }).click();
	await form.getByRole('radio', { name: 'بطيئة' }).check();
	await page.getByRole('button', { name: 'Reset' }).click();
	await expect(form.getByRole('progressbar')).toHaveText('السؤال 2 من 2');
	await expect(talks).toBeChecked();
	await form.getByRole('button', { name: 'السابق' }).click();
	await expect(form.getByRole('radio', { name: 'مناسبة' })).toBeChecked();
});

test('a cancelled reset changes nothing', async ({ page }) => {
	const text = feedback(page).getByRole('textbox');
	await page.evaluate(() => window.addEventListener('reset', (event) => event.preventDefault()));
	await text.fill('x');
	await page.getByRole('button', { name: 'Reset' }).click();
	// The next letter is added to what the component holds, not only to the input.
	await text.pressSequentially('y');
	await expect(text).toHaveValue(/^(xy|yx)$/);
});

test('the second click of a double click does not submit', async ({ page }) => {
	await project(page).getByLabel('Node.js').check();
	await button(page, 'Next').click();
	await button(page, 'Skip').click();
	await project(page).getByLabel('Your notes').fill('None');
	const click = (detail: number) =>
		button(page, 'Submit').evaluate(
			(element, detail) =>
				element.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail })),
			detail
		);
	await click(2);
	await expect(page.getByTestId('answers')).toBeEmpty();
	await click(1);
	await expect(page.getByTestId('answers')).toContainText('"notes":"None"');
});

test('disabling the question on screen moves on, and takes focus only if it was there', async ({
	page
}) => {
	const form = feedback(page);
	const toggle = page.getByLabel('Disable topics');
	await toggle.focus();
	await page.keyboard.press('Space');
	await expect(form.getByRole('progressbar')).toHaveText('السؤال 1 من 1');
	await expect(toggle).toBeFocused();
	await toggle.uncheck();
	await form.getByRole('button', { name: 'التالي' }).click();
	await form.getByRole('checkbox').first().focus();
	await toggle.evaluate((input: HTMLInputElement) => input.click());
	await expect(form.getByRole('radiogroup')).toBeFocused();
});

test('is on the first question before any script runs', async ({ request }) => {
	const html = await (await request.get('/questionnaire')).text();
	expect(html).toContain('Question 1 of 3');
	expect(html).toContain('Where will it run?');
});

test('an answer given before the script runs is kept or cleared, never half', async ({ page }) => {
	let release = () => {};
	const held = new Promise<void>((resolve) => (release = resolve));
	await page.route(/\.(js|ts|svelte)(\?|$)|@vite|@id|@fs/, async (route) => {
		await held;
		await route.continue();
	});
	await page.goto('/questionnaire', { waitUntil: 'commit' });
	const node = project(page).getByRole('radio', { name: 'Node.js' });
	await node.check();
	release();
	await page.waitForLoadState('networkidle');
	const checked = await node.isChecked();
	await button(page, 'Next').click();
	await expect(progress(page)).toHaveText(checked ? 'Question 2 of 3' : 'Question 1 of 3');
});
