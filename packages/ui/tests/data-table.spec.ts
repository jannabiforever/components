import { expect, test, type Page } from '@playwright/test';

test.beforeEach(async ({ page }) => {
	await page.goto('/data-table', { waitUntil: 'networkidle' });
});

function parts(page: Page, section: string, name: string) {
	const region = page.getByRole('region', { name: section, exact: true });
	const table = region.getByRole('table', { name });
	const body = table.getByRole('rowgroup').nth(1);
	return {
		region,
		table,
		rows: body.getByRole('row'),
		row: (text: string) => body.getByRole('row').filter({ hasText: text }),
		header: (text: string) => table.getByRole('columnheader', { name: text }),
		all: table.getByRole('checkbox', { name: /^Select all/ }),
		select: (email: string) => table.getByRole('checkbox', { name: `Select ${email}` }),
		status: region.getByRole('status'),
		search: region.getByRole('searchbox', { name: 'Filter emails' }),
		next: region.getByRole('button', { name: 'Next page' }),
		previous: region.getByRole('button', { name: 'Previous page' })
	};
}
const payments = (page: Page) => parts(page, 'Payments', 'Payments');
const strict = (page: Page) => parts(page, 'Every rule the other way round', 'Other rules');

test('a header sorts by keyboard, says so, and keeps focus', async ({ page }) => {
	const { header, rows } = payments(page);
	const amount = header('Amount');
	await expect(amount).not.toHaveAttribute('aria-sort');
	await amount.getByRole('button').focus();

	await page.keyboard.press('Enter');
	await expect(amount).toHaveAttribute('aria-sort', 'ascending');
	await expect(rows.first()).toContainText('ken1@');
	await page.keyboard.press('Space');
	await expect(amount).toHaveAttribute('aria-sort', 'descending');
	await expect(rows.first()).toContainText('ada6@');
	await expect(amount.getByRole('button')).toBeFocused();

	await header('Status').getByRole('button').click();
	await expect(header('Status')).toHaveAttribute('aria-sort', 'ascending');
	await expect(amount).not.toHaveAttribute('aria-sort');
	await expect(rows.first()).toContainText('pending');
	await header('Status').getByRole('button').click();
	await expect(rows.first()).toContainText('failed');
	await header('Status').getByRole('button').click();
	await expect(header('Status')).not.toHaveAttribute('aria-sort');
	await expect(rows.first()).toContainText('ken1@');

	await expect(header('Actions').getByRole('button')).toHaveCount(0);
});

test('a row without a value is last in both directions, or first if chosen', async ({ page }) => {
	const main = payments(page);
	const amount = main.header('Amount').getByRole('button');
	for (let press = 0; press < 2; press++) {
		await amount.click();
		await main.next.click();
		await main.next.click();
		await expect(main.rows.last()).toContainText('carmella5@');
	}
	const other = strict(page);
	await other.header('Amount').getByRole('button').click();
	await expect(other.header('Amount')).toHaveAttribute('aria-sort', 'descending');
	await expect(other.rows.first()).toContainText('carmella5@');
	await other.header('Amount').getByRole('button').click();
	await expect(other.header('Amount')).toHaveAttribute('aria-sort', 'ascending');
	await expect(other.rows.first()).toContainText('carmella5@');
	// This cycle has no `none`.
	await other.header('Amount').getByRole('button').click();
	await expect(other.header('Amount')).toHaveAttribute('aria-sort', 'descending');
});

test('pages, and the button at the end keeps focus', async ({ page }) => {
	const { next, previous, rows, status } = payments(page);
	await expect(status).toHaveText('12 results, page 1 of 3');
	await expect(previous).toHaveAttribute('aria-disabled', 'true');
	await next.focus();
	await page.keyboard.press('Enter');
	await expect(status).toHaveText('12 results, page 2 of 3');
	await page.keyboard.press('Enter');
	await expect(status).toHaveText('12 results, page 3 of 3');
	await expect(rows).toHaveCount(2);
	await expect(next).toHaveAttribute('aria-disabled', 'true');
	await expect(next).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(status).toHaveText('12 results, page 3 of 3');
	await previous.click();
	await expect(status).toHaveText('12 results, page 2 of 3');
});

test('filters combine, go to the first page, and can leave nothing', async ({ page }) => {
	const { region, table, next, rows, search, status } = payments(page);
	await next.click();
	await search.fill('KEN');
	await expect(status).toHaveText('2 results, page 1 of 1');
	await region.getByRole('checkbox', { name: 'Failed only' }).check();
	await expect(status).toHaveText('0 results, page 1 of 1');
	await expect(rows).toHaveCount(1);
	await expect(table.getByRole('cell', { name: 'No results' })).toHaveAttribute('colspan', '6');
	await expect(table.getByRole('checkbox', { name: /^Select all/ })).toBeDisabled();
	await search.fill('');
	await expect(status).toHaveText('3 results, page 1 of 1');
});

test('filtering and sorting stay on the page if chosen', async ({ page }) => {
	const { header, next, search, status } = strict(page);
	await next.click();
	await header('Email').getByRole('button').click();
	await expect(status).toHaveText('12 results, page 2 of 3');
	await search.fill('a');
	await expect(status).toHaveText('12 results, page 2 of 3');
	await search.fill('ken');
	await expect(status).toHaveText('2 results, page 1 of 1');

	const main = payments(page);
	await main.next.click();
	await main.header('Email').getByRole('button').click();
	await expect(main.status).toHaveText('12 results, page 1 of 3');
});

test('select all is about this page, and shows a part as mixed', async ({ page }) => {
	const { all, next, region, row, select } = payments(page);
	await expect(all).toHaveAccessibleName('Select all rows on this page');
	await select('ken1@example.com').check();
	await expect(row('ken1@')).toHaveAttribute('data-state', 'selected');
	await expect(all).toBeChecked({ indeterminate: true });
	await all.click();
	await expect(all).toBeChecked();
	await expect(region.getByText('5 selected')).toBeVisible();
	await next.click();
	await expect(all).not.toBeChecked();
	await expect(all).toHaveJSProperty('indeterminate', false);
	await select('grace7@example.com').check();
	await expect(region.getByText('6 selected')).toBeVisible();
	await all.click();
	await all.click();
	await expect(region.getByText('5 selected')).toBeVisible();
});

test('selection survives sorting, paging and a filter', async ({ page }) => {
	const { header, region, search, select } = payments(page);
	await select('ken1@example.com').focus();
	await page.keyboard.press('Space');
	await header('Email').getByRole('button').click();
	await search.fill('silas');
	await expect(region.getByText('1 selected')).toBeVisible();
	await search.fill('ken');
	await expect(select('ken1@example.com')).toBeChecked();
	await expect(select('ken8@example.com')).not.toBeChecked();
});

test('select all is about every filtered row, and a hidden row is unselected, if chosen', async ({
	page
}) => {
	const { all, region, search, select } = strict(page);
	await expect(all).toHaveAccessibleName('Select all rows');
	await all.check();
	await expect(region.getByText('12 selected')).toBeVisible();
	await search.fill('ken');
	await expect(region.getByText('2 selected')).toBeVisible();
	await expect(all).toBeChecked();
	await search.fill('');
	await expect(region.getByText('2 selected')).toBeVisible();
	await expect(select('ken1@example.com')).toBeChecked();
	await expect(select('abe2@example.com')).not.toBeChecked();
	await expect(all).toBeChecked({ indeterminate: true });
});

test('a deleted row is not selected, and the page stays in range', async ({ page }) => {
	const { all, next, region, row, status } = payments(page);
	await next.click();
	await next.click();
	await all.check();
	await row('silas11@').getByRole('button', { name: 'Delete silas11@example.com' }).click();
	await expect(region.getByText('1 selected')).toBeVisible();
	await region.getByRole('button', { name: 'Delete selected' }).click();
	await expect(status).toHaveText('10 results, page 2 of 2');
	await expect(region.getByText(/\d selected/)).toHaveCount(0);
});

test('columns hide and show, but never the last one', async ({ page }) => {
	const { header, region, table } = payments(page);
	await header('Amount').getByRole('button').click();
	const menu = region.getByRole('button', { name: 'Columns' });
	await menu.focus();
	await page.keyboard.press('Enter');
	const list = region.getByRole('group', { name: 'Columns' });
	await expect(list).toBeVisible();
	for (const name of ['Amount', 'Status', 'Due', 'Actions']) {
		await list.getByRole('checkbox', { name }).uncheck();
		await expect(header(name)).toHaveCount(0);
	}
	await expect(list.getByRole('checkbox', { name: 'Email' })).toBeDisabled();
	// By keyboard, because Safari gives a clicked checkbox no focus, and then has none to return.
	await list.getByRole('checkbox', { name: 'Amount' }).focus();
	await page.keyboard.press('Space');
	await expect(header('Amount')).toHaveAttribute('aria-sort', 'ascending');
	await expect(table.getByRole('columnheader')).toHaveCount(3);
	await page.keyboard.press('Escape');
	await expect(list).toBeHidden();
	await expect(menu).toBeFocused();
});

test('the column list opens under its button, also right to left', async ({ page }) => {
	for (const [name, side] of [
		['Columns', 'right'],
		['الأعمدة', 'left']
	] as const) {
		const button = page.getByRole('button', { name });
		await button.click();
		const list = page.getByRole('group', { name });
		const edges = (element: Element) => {
			const { left, right, top, bottom } = element.getBoundingClientRect();
			return { left, right, top, bottom };
		};
		const [anchor, box] = [await button.evaluate(edges), await list.evaluate(edges)];
		expect(Math.abs(anchor[side] - box[side])).toBeLessThan(1.5);
		expect(box.top).toBeGreaterThanOrEqual(anchor.bottom);
		await page.keyboard.press('Escape');
	}
});

test('cells: row header, a cell of its own, and a plain value', async ({ page }) => {
	const { row, table } = payments(page);
	await expect(table.getByRole('rowheader', { name: 'ken1@example.com' })).toBeVisible();
	await expect(row('ken1@').getByRole('cell', { name: '$0.50' })).toHaveCSS('text-align', 'end');
	await expect(strict(page).row('ken1@').getByRole('cell', { name: '0.5' })).toBeVisible();
});

test('a narrow screen scrolls the table, not the page', async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 800 });
	const scroller = page.getByRole('region', { name: 'Payments' }).locator('[tabindex="0"]');
	await expect(scroller).toHaveAttribute('aria-label', 'Payments');
	expect(
		await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
	).toBeLessThanOrEqual(0);
});
