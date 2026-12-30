import { expect, test, type Locator, type Page } from '@playwright/test';

test.beforeEach(async ({ page }) => {
	await page.goto('/slider', { waitUntil: 'networkidle' });
});

const slider = (page: Page, name: string) => page.getByRole('slider', { name, exact: true });
const values = (group: Locator) =>
	group.getByRole('slider').evaluateAll((inputs) => inputs.map((i) => Number((i as HTMLInputElement).value)));
const focused = (page: Page) => page.evaluate(() => document.activeElement?.getAttribute('aria-label'));

/** Where the middle of a thumb is at a value from 0 to 100. */
async function point(target: Locator, value: number, side: 'left' | 'right' | 'bottom' = 'left') {
	await target.scrollIntoViewIfNeeded();
	const box = (await target.boundingBox())!;
	const across = side === 'bottom' ? box.width : box.height;
	const along = across / 2 + ((side === 'bottom' ? box.height : box.width) - across) * (value / 100);
	if (side === 'bottom') return [box.x + across / 2, box.y + box.height - along] as const;
	return [side === 'left' ? box.x + along : box.x + box.width - along, box.y + across / 2] as const;
}

async function drag(
	page: Page,
	target: Locator,
	from: number,
	to: number,
	side?: 'left' | 'right' | 'bottom'
) {
	await page.mouse.move(...(await point(target, from, side)));
	await page.mouse.down();
	await page.mouse.move(...(await point(target, (from + to) / 2, side)));
	await page.mouse.move(...(await point(target, to, side)));
	await page.mouse.up();
}

test('a click and a key move one thumb, and the app can too', async ({ page }) => {
	const volume = slider(page, 'Volume');
	await expect(volume).toHaveAccessibleDescription('33 of 100');
	await page.mouse.click(...(await point(volume, 60)));
	await expect(volume).toHaveValue('60');
	await volume.press('ArrowRight');
	await expect(page.getByText('61 of 100')).toBeVisible();
	await page.getByRole('button', { name: 'Set 80' }).click();
	await expect(volume).toHaveValue('80');
	// The browser cuts the value down to the maximum, and the app's value comes back.
	await page.getByRole('button', { name: 'Change max' }).click();
	await expect(volume).toHaveValue('50');
	await page.getByRole('button', { name: 'Change max' }).click();
	await expect(volume).toHaveValue('80');
});

test('steps have no rounding noise', async ({ page }) => {
	const zoom = slider(page, 'Zoom');
	await expect(zoom).toHaveValue('0.3');
	await expect(zoom).toHaveAttribute('aria-valuetext', '30%');
	for (const value of ['0.4', '0.5', '0.6', '0.7']) {
		await zoom.press('ArrowUp');
		await expect(page.getByText(value, { exact: true })).toBeVisible();
	}
});

test('a value the app refuses does not stay on screen', async ({ page }) => {
	const limited = slider(page, 'At most 40');
	await limited.press('End');
	await expect(limited).toHaveValue('40');
	await limited.press('End');
	await expect(limited).toHaveValue('40');
});

test('a press on the track moves the nearest thumb and keeps dragging it', async ({ page }) => {
	const price = page.getByTestId('price');
	await page.mouse.click(...(await point(price, 40)));
	expect(await values(price)).toEqual([40, 80]);
	expect(await focused(page)).toBe('Lowest price');
	await page.mouse.click(...(await point(price, 90)));
	expect(await values(price)).toEqual([40, 90]);
	expect(await focused(page)).toBe('Highest price');
	await drag(page, price, 70, 60);
	expect(await values(price)).toEqual([40, 60]);
});

test('pressing a thumb off its centre does not move it', async ({ page }) => {
	const price = page.getByTestId('price');
	const [x, y] = await point(price, 20);
	await page.mouse.click(x + 6, y);
	expect(await values(price)).toEqual([20, 80]);
	expect(await focused(page)).toBe('Lowest price');
	await expect(page.getByTestId('events')).toBeEmpty();
});

test('thumbs stop at each other, by pointer and by key', async ({ page }) => {
	const price = page.getByTestId('price');
	await drag(page, price, 20, 95);
	expect(await values(price)).toEqual([80, 80]);
	await slider(page, 'Highest price').press('ArrowLeft');
	expect(await values(price)).toEqual([80, 80]);
	await slider(page, 'Lowest price').press('Home');
	expect(await values(price)).toEqual([0, 80]);
});

test('a thumb pushes the other, by pointer and by key', async ({ page }) => {
	const hours = page.getByTestId('hours');
	await drag(page, hours, (9 / 24) * 100, 100);
	expect(await values(hours)).toEqual([24, 24]);
	await slider(page, 'Closes').press('Home');
	expect(await values(hours)).toEqual([0, 0]);
	await slider(page, 'Opens').press('ArrowUp');
	expect(await values(hours)).toEqual([1, 1]);
	await expect(slider(page, 'Closes')).toHaveAttribute('aria-valuetext', '1:00');
});

test('two thumbs in one place come apart either way, and at both ends', async ({ page }) => {
	const price = page.getByTestId('price');
	const [lower, upper] = [slider(page, 'Lowest price'), slider(page, 'Highest price')];
	const together = async (at: number) => {
		await lower.fill('0');
		await upper.fill(String(at));
		await lower.fill(String(at));
		expect(await values(price)).toEqual([at, at]);
	};
	await together(100);
	await drag(page, price, 100, 70);
	expect(await values(price)).toEqual([70, 100]);
	await together(0);
	await drag(page, price, 0, 30);
	expect(await values(price)).toEqual([0, 30]);
	await together(50);
	await drag(page, price, 50, 60);
	expect(await values(price)).toEqual([50, 60]);
	await together(50);
	await drag(page, price, 50, 40);
	expect(await values(price)).toEqual([40, 50]);
	await together(50);
	await page.mouse.click(...(await point(price, 20)));
	expect(await values(price)).toEqual([20, 50]);
});

test('input runs on each change and change once, with the new value', async ({ page }) => {
	const price = page.getByTestId('price');
	const events = page.getByTestId('events');
	await slider(page, 'Lowest price').press('ArrowUp');
	await expect(events).toHaveText('input 21-80, change 21-80');
	await drag(page, price, 21, 41);
	await expect(events).toHaveText(
		'input 21-80, change 21-80, input 31-80, input 41-80, change 41-80'
	);
});

test('a touch that turns into scrolling puts the value back', async ({ page }) => {
	const price = page.getByTestId('price');
	const [clientX, clientY] = await point(price, 60);
	await price.evaluate(
		(node, init) => {
			// A made-up pointer cannot be captured.
			node.setPointerCapture = () => {};
			node.dispatchEvent(new PointerEvent('pointerdown', init));
		},
		{ clientX, clientY, isPrimary: true, pointerType: 'touch', bubbles: true }
	);
	expect(await values(price)).toEqual([20, 60]);
	await price.dispatchEvent('pointercancel');
	expect(await values(price)).toEqual([20, 80]);
	await expect(page.getByText('$20 to $80')).toBeVisible();
});

test('vertical runs from the bottom', async ({ page }) => {
	const bass = slider(page, 'Bass');
	await expect(bass).toHaveAttribute('aria-orientation', 'vertical');
	await page.mouse.click(...(await point(bass, 75, 'bottom')));
	// Browsers round a press to a step in their own way.
	expect(Math.abs(Number(await bass.inputValue()) - 75)).toBeLessThanOrEqual(1);
	const band = page.getByTestId('band');
	await drag(page, band, 30, 10, 'bottom');
	await drag(page, band, 70, 90, 'bottom');
	expect(await values(band)).toEqual([10, 90]);
});

test('a style sets the height of a vertical range slider', async ({ page }) => {
	const band = page.getByTestId('band');
	await band.evaluate((node) => (node.style.height = '300px'));
	expect((await band.getByRole('slider').last().boundingBox())!.height).toBe(300);
	await drag(page, band, 30, 10, 'bottom');
	expect(await values(band)).toEqual([10, 70]);
});

test('right-to-left runs from the right', async ({ page }) => {
	const single = page.getByTestId('rtl');
	await page.mouse.click(...(await point(single, 80, 'right')));
	await expect(single).toHaveValue('80');
	const range = page.getByTestId('rtl-range');
	await drag(page, range, 40, 60, 'right');
	await drag(page, range, 10, 20, 'right');
	expect(await values(range)).toEqual([20, 60]);
	await slider(page, 'إلى').press('ArrowLeft');
	expect(await values(range)).toEqual([20, 61]);
});

test('the Field names the pair, and each thumb has its own label', async ({ page }) => {
	const age = page.getByRole('group', { name: 'Age' });
	await expect(age).toHaveAccessibleDescription(
		'Of the people you want to reach. Pick a wider range.'
	);
	for (const name of ['Youngest', 'Oldest']) {
		const thumb = age.getByRole('slider', { name, exact: true });
		await expect(thumb).toHaveAttribute('aria-invalid', 'true');
		await expect(thumb).not.toHaveAttribute('required');
	}
	await page.getByText('Age', { exact: true }).click();
	await expect(slider(page, 'Youngest')).toBeFocused();
	await expect(page.getByRole('group', { name: 'Opening hours' }).getByRole('slider')).toHaveCount(2);
});

test('sends its values, and a reset goes back to the first ones', async ({ page }) => {
	const send = page.getByRole('button', { name: 'Send' });
	const sent = page.getByTestId('sent');
	await slider(page, 'Rating').press('ArrowRight');
	await slider(page, 'Youngest').fill('50');
	await send.click();
	await expect(sent).toHaveText('[["rating","8"],["age_min","50"],["age_max","50"]]');
	await page.getByRole('button', { name: 'Reset' }).click();
	await expect(slider(page, 'Rating')).toHaveValue('6');
	await send.click();
	await expect(sent).toHaveText('[["rating","6"],["age_min","30"],["age_max","35"]]');
	// The component's own value went back too, not only the input's.
	await slider(page, 'Youngest').press('ArrowRight');
	await expect(slider(page, 'Oldest')).toHaveValue('35');
});

test('a cancelled reset changes nothing', async ({ page }) => {
	await page.evaluate(() => window.addEventListener('reset', (event) => event.preventDefault()));
	await slider(page, 'Rating').press('ArrowRight');
	await page.getByRole('button', { name: 'Reset' }).click();
	await page.getByRole('button', { name: 'Send' }).click();
	await expect(page.getByTestId('sent')).toHaveText(/"rating","8"/);
	await expect(slider(page, 'Rating')).toHaveValue('8');
});

test('disabled, alone or by a FieldSet, does not move', async ({ page }) => {
	await expect(slider(page, 'Brightness')).toBeDisabled();
	const group = page.getByTestId('disabled');
	await expect(slider(page, 'Darkest')).toBeDisabled();
	await drag(page, group, 25, 50);
	expect(await values(group)).toEqual([25, 75]);
});

test('server HTML has the values, and keeps a move made before the code loads', async ({
	page
}) => {
	let start = () => {};
	const loaded = new Promise<void>((resolve) => (start = resolve));
	await page.route(/\.(js|ts|svelte|mjs)(\?|$)|@fs|@id/, async (route) => {
		await loaded;
		await route.continue();
	});
	await page.goto('/slider', { waitUntil: 'commit' });
	const volume = slider(page, 'Volume');
	await expect(volume).toHaveValue('33');
	await expect(slider(page, 'Highest price')).toHaveValue('80');
	await volume.fill('70');
	start();
	await expect(page.getByText('70 of 100')).toBeVisible();
	await expect(volume).toHaveValue('70');
});

test('Tab visits both thumbs, and focus shows on a key but not on a press', async ({
	page,
	browserName
}) => {
	test.skip(browserName === 'webkit', 'Safari on a Mac only visits sliders with Option and Tab');
	const price = page.getByTestId('price');
	const ring = () => slider(page, 'Lowest price').evaluate((input) => input.matches(':focus-visible'));
	await page.mouse.click(...(await point(price, 30)));
	expect(await focused(page)).toBe('Lowest price');
	expect(await ring()).toBe(false);
	await page.keyboard.press('ArrowUp');
	await page.keyboard.press('Tab');
	expect(await focused(page)).toBe('Highest price');
	await page.keyboard.press('Shift+Tab');
	expect(await focused(page)).toBe('Lowest price');
	expect(await ring()).toBe(true);
});
