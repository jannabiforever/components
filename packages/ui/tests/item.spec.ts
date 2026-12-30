import { expect, test, type Locator } from '@playwright/test';

test.beforeEach(({ page }) => page.goto('/item'));

// Rounded, because Firefox reports positions with a small error.
const box = (locator: Locator) =>
	locator.evaluate((element) => {
		const { left, right, top, bottom } = element.getBoundingClientRect();
		return {
			left: Math.round(left),
			right: Math.round(right),
			top: Math.round(top),
			bottom: Math.round(bottom)
		};
	});

test('a group is a list, and its lines are not items', async ({ page }) => {
	const list = page.getByRole('list', { name: 'Group with lines' });
	await expect(list.getByRole('listitem')).toHaveCount(3);
	await expect(list.locator('[data-item-separator]')).toHaveCount(2);
	await expect(list).toMatchAriaSnapshot(`
		- list "Group with lines":
		  - /children: equal
		  - listitem:
		    - link "Ada"
		    - text: ada@example.com
		    - button "Invite Ada"
		  - listitem:
		    - link "Grace"
		    - text: grace@example.com
		    - button "Invite Grace"
		  - listitem:
		    - link "Linus"
		    - text: linus@example.com
		    - button "Invite Linus"
	`);
});

test('only list items are directly inside a list', async ({ page }) => {
	const children = await page
		.locator('main ul')
		.evaluateAll((lists) => lists.flatMap((list) => [...list.children].map((child) => child.tagName)));
	expect(new Set(children)).toEqual(new Set(['LI']));
	await expect(page.getByTestId('variant-default')).toHaveJSProperty('tagName', 'DIV');
});

test('a link in a group stays a link inside a list item', async ({ page }) => {
	const list = page.getByRole('list', { name: 'Group of links' });
	await expect(list.getByRole('listitem')).toHaveCount(2);
	await expect(
		list.getByRole('listitem').first().getByRole('link', { name: 'Low tide The Harbour 3:45' })
	).toBeVisible();
});

test('a link item shows focus and hover, and Enter follows it', async ({ page }) => {
	const link = page.getByTestId('link');
	const style = (name: 'outlineStyle' | 'backgroundColor') =>
		link.evaluate((element, name) => getComputedStyle(element)[name], name);
	const idle = await style('backgroundColor');
	await link.hover();
	await expect.poll(() => style('backgroundColor')).not.toBe(idle);
	// A key press first, so that the browser shows focus.
	await page.keyboard.press('Shift');
	await link.focus();
	expect(await style('outlineStyle')).toBe('solid');
	await page.keyboard.press('Enter');
	await expect(page).toHaveURL(/#docs$/);
});

test('misplaced parts throw an error that says what to do', async ({ page }) => {
	// SvelteKit hides the message from the page, so read it from the console. Firefox prints an
	// error as a handle, which is gone if the page has moved on.
	const errors: string[] = [];
	page.on('console', async (message) => {
		for (const arg of message.args())
			errors.push(await arg.evaluate((value) => String(value)).catch(() => ''));
	});
	await page.goto('/item/misuse');
	await expect(page.getByText('Rejected')).toHaveCount(2);
	await expect.poll(() => errors.join()).toContain('ItemActions cannot be inside an ItemLink');
	await expect.poll(() => errors.join()).toContain('ItemSeparator must be directly inside an ItemGroup');
});

test('media comes first and actions last, in both directions', async ({ page }) => {
	for (const id of ['variant-outline', 'rtl']) {
		const item = page.getByTestId(id);
		const media = await box(item.locator('svg'));
		const actions = await box(item.getByRole('button'));
		if (id === 'rtl') expect(actions.right).toBeLessThan(media.left);
		else expect(media.right).toBeLessThan(actions.left);
	}
});

test('an image is a square that follows the size', async ({ page }) => {
	for (const [size, side] of Object.entries({ default: 40, sm: 32, xs: 24 })) {
		const image = await box(page.getByTestId(`size-${size}`).locator('img'));
		expect([image.right - image.left, image.bottom - image.top]).toEqual([side, side]);
	}
});

test('in a narrow item the actions move below, and nothing sticks out', async ({ page }) => {
	const item = page.getByTestId('narrow');
	const title = await box(item.getByText('averyvery'));
	const actions = await box(item.getByRole('button', { name: 'Download' }));
	expect(actions.top).toBeGreaterThanOrEqual(title.bottom);
	expect(await item.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true);
});

test('items in one row of a grid are equally tall, links too', async ({ page }) => {
	const grid = page.getByTestId('grid');
	const link = await box(grid.getByRole('link'));
	const item = await box(grid.getByRole('listitem').last());
	expect(link.bottom).toBe(item.bottom);
	const titles = [await box(grid.getByText('Small')), await box(grid.getByText('Large'))];
	expect(titles[0]?.top).toBe(titles[1]?.top);
});

test('lines stay visible in forced colours mode', async ({ page }) => {
	await page.emulateMedia({ forcedColors: 'active' });
	const line = await page
		.locator('[data-item-separator]')
		.first()
		.evaluate((element) => getComputedStyle(element).borderTopColor);
	const behind = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
	expect(line).not.toBe(behind);
});
