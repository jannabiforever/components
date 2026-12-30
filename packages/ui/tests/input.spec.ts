import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
	await page.goto('/input', { waitUntil: 'networkidle' });
});

// Any files will do.
const file = (name: string) => `src/lib/${name}`;

test('passes a class and data attributes on to the input', async ({ page }) => {
	const basic = page.getByRole('textbox', { name: 'Basic' });
	await expect(basic).toHaveClass(/mine/);
	await expect(basic).toHaveAttribute('data-testid', 'basic');
	await expect(page.locator('input[type=number]')).toHaveAttribute('data-testid', 'seats');
	await expect(page.locator('input[type=file]').first()).toHaveAttribute('data-testid', 'picture');
});

test('takes its label, description, error and state from the Field', async ({ page }) => {
	const username = page.getByLabel('Username');
	await page.getByText('Username').click();
	await expect(username).toBeFocused();
	await expect(username).toHaveAccessibleDescription('Letters and numbers only.');
	await expect(page.getByLabel('Workspace')).toBeDisabled();
	await expect(page.getByLabel('Full name')).toHaveAttribute('required');
	await expect(page.getByLabel('Picture')).toHaveAccessibleDescription(/Chosen: none/);

	const email = page.getByLabel('Email');
	const border = () => email.evaluate((element) => getComputedStyle(element).borderTopColor);
	await expect(email).toHaveAttribute('aria-invalid', 'true');
	await expect(email).toHaveAccessibleDescription('Enter a whole email address.');
	const invalid = await border();
	await email.fill('jane@example.com');
	await expect(email).not.toHaveAttribute('aria-invalid');
	await expect.poll(border).not.toBe(invalid);
});

test('shows a focus outline', async ({ page }) => {
	const basic = page.getByLabel('Basic');
	await basic.focus();
	await expect(basic).toHaveCSS('outline-style', 'solid');
});

test('a number input gives a number, or null when empty', async ({ page }) => {
	const seats = page.getByRole('spinbutton', { name: 'Seats' });
	const values = page.getByTestId('values');
	await expect(values).toHaveText('["Jane",2,""]');
	await seats.fill('12');
	await expect(values).toHaveText('["Jane",12,""]');
	await seats.press('ArrowUp');
	await expect(values).toHaveText('["Jane",13,""]');
	await seats.fill('');
	await expect(values).toHaveText('["Jane",null,""]');
});

test('text that is not a number yet is null, and stays while typing', async ({ page }) => {
	const seats = page.getByLabel('Seats');
	await seats.fill('');
	await seats.pressSequentially('1e');
	await expect(page.getByTestId('values')).toHaveText('["Jane",null,""]');
	await seats.pressSequentially('2');
	await expect(page.getByTestId('values')).toHaveText('["Jane",100,""]');
});

test('setting files to null clears the choice', async ({ page }) => {
	const picture = page.getByLabel('Picture');
	const count = () => picture.evaluate((element: HTMLInputElement) => element.files?.length);
	for (const name of ['assets/favicon.svg', 'tokens.css']) {
		await picture.setInputFiles(file(name));
		await expect(page.getByTestId('picture-name')).toHaveText(name.split('/').at(-1)!);
		expect(await count()).toBe(1);
		await page.getByRole('button', { name: 'Clear' }).click();
		await expect(page.getByTestId('picture-name')).toHaveText('none');
		expect(await count()).toBe(0);
	}
});

test('Enter submits the form around it', async ({ page }) => {
	const search = page.getByRole('searchbox', { name: 'Search' });
	await search.fill('shoes');
	await search.press('Enter');
	await expect(page.getByTestId('searched')).toHaveText('shoes');
});

test('a form sends every value, and a reset goes back to the defaults', async ({ page }) => {
	const values = page.getByTestId('values');
	await page.getByLabel('Full name').fill('Ada');
	await page.getByLabel('Seats').fill('5');
	await page.getByLabel('Attachments').setInputFiles([file('assets/favicon.svg'), file('tokens.css')]);
	await expect(values).toHaveText('["Ada",5,"favicon.svg, tokens.css"]');
	await page.getByRole('button', { name: 'Send' }).click();
	await expect(page.getByTestId('sent')).toHaveText('name=Ada seats=5 files=favicon.svg files=tokens.css');

	await page.getByRole('button', { name: 'Reset' }).click();
	await expect(values).toHaveText('["Jane",2,""]');
	await expect(page.getByLabel('Full name')).toHaveValue('Jane');
	await expect(page.getByLabel('Seats')).toHaveValue('2');
	await expect(page.getByLabel('Attachments')).toHaveValue('');
});

test('the browser stops a form with an empty required input', async ({ page }) => {
	await page.getByLabel('Full name').fill('');
	await page.getByRole('button', { name: 'Send' }).click();
	await expect(page.getByLabel('Full name')).toBeFocused();
	await expect(page.getByTestId('sent')).toHaveText('');
});

test('every type is as tall as a button and as wide as its container', async ({ page }) => {
	const sizes = await page.locator('main .stack input').evaluateAll((inputs) =>
		inputs.map((input) => ({
			height: input.getBoundingClientRect().height,
			fits: input.scrollWidth <= input.clientWidth || input.matches('[type=file]')
		}))
	);
	expect(sizes).toHaveLength(13);
	for (const size of sizes) expect(size).toEqual({ height: 36, fits: true });
	const username = await page.getByLabel('Username').boundingBox();
	expect(username?.width).toBe(448);
});

// Its parts are in a closed shadow root, so compare what is drawn above and below them.
test('a date sits in the middle of its box', async ({ page }) => {
	const start = page.getByLabel('Start');
	await start.fill('2026-12-30');
	const png = (await start.screenshot({ scale: 'css' })).toString('base64');
	const [above, below] = await page.evaluate(async (png) => {
		const image = new Image();
		image.src = `data:image/png;base64,${png}`;
		await image.decode();
		const canvas = new OffscreenCanvas(image.width, image.height);
		const context = canvas.getContext('2d')!;
		context.drawImage(image, 0, 0);
		// The digits only: past the left corner, before the calendar icon, inside the border.
		const [left, top, width, height] = [12, 3, 60, image.height - 6];
		const { data } = context.getImageData(left, top, width, height);
		const inked = Array.from({ length: height }, (_, y) => y).filter((y) =>
			Array.from({ length: width }, (_, x) => data[(y * width + x) * 4]!).some((red) => red < 128)
		);
		return [inked[0]!, height - 1 - inked.at(-1)!] as const;
	}, png);
	expect(Math.abs(above - below)).toBeLessThanOrEqual(4);
});

test('text is large enough on a phone that iOS does not zoom', async ({ page }) => {
	await expect(page.getByLabel('Username')).toHaveCSS('font-size', '14px');
	await page.setViewportSize({ width: 390, height: 800 });
	for (const name of ['Username', 'Seats', 'Picture'])
		await expect(page.getByLabel(name)).toHaveCSS('font-size', '16px');
});
