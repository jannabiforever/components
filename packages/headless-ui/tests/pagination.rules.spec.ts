// Writes rules/pagination.md by running `paginate`, so the page shows what the code does. If the
// two differ, this test fails. `pnpm rules` rewrites the page. No browser is opened.
import { expect, test } from '@playwright/test';
import { paginate } from '../src/lib/pagination/index.js';

const row = (page: number, pageCount: number) => {
	const { items, previous, next } = paginate(page, pageCount);
	const shown = items.map((item) =>
		item.type === 'gap' ? '…' : item.current ? `**${item.page}**` : item.page
	);
	return `| ${page} | ${pageCount} | ${shown.join(' ') || '-'} | ${previous ?? '-'} | ${next ?? '-'} |`;
};

const table = (cases: [page: number, pageCount: number][]) => [
	'| Page | Of | Shows | Previous | Next |',
	'| --- | --- | --- | --- | --- |',
	...cases.map(([page, pageCount]) => row(page, pageCount))
];

const everyPage = (pageCount: number) =>
	Array.from({ length: pageCount }, (_, index): [number, number] => [index + 1, pageCount]);

test('rules/pagination.md matches the code', () => {
	const page = [
		'<!-- Written by tests/pagination.rules.spec.ts. Run `pnpm rules` instead of editing. -->',
		'',
		'# Pagination',
		'',
		'What `paginate(page, pageCount)` returns. The current page is bold, `…` is a gap, and `-` is nothing.',
		'',
		'## Every page of ten',
		'',
		'A gap always hides two pages or more. Where it would hide one, that page is shown.',
		'',
		...table(everyPage(10)),
		'',
		'## Few pages',
		'',
		'Up to seven pages are all shown.',
		'',
		...table([[1, 0], [1, 1], [1, 2], [4, 7], [4, 8], [5, 8]]),
		'',
		'## A page that does not exist',
		'',
		'No page is current. Previous and next lead back to pages that exist.',
		'',
		...table([[0, 10], [-5, 10], [11, 10], [99, 10], [2, 1], [NaN, 10], [2.5, 10]]),
		''
	].join('\n');
	expect(page, 'Run `pnpm rules` to update it').toMatchSnapshot(['rules', 'pagination.md']);
});

test('holds for every page of every count', () => {
	for (let pageCount = 1; pageCount <= 30; pageCount++) {
		for (let page = -2; page <= pageCount + 3; page++) {
			const { items, previous, next } = paginate(page, pageCount);
			const where = `page ${page} of ${pageCount}`;
			const exists = page >= 1 && page <= pageCount;
			expect(items.length, where).toBe(Math.min(pageCount, 7));

			const numbers = items.flatMap((item) => (item.type === 'page' ? item.page : []));
			expect(numbers[0], where).toBe(1);
			expect(numbers.at(-1), where).toBe(pageCount);
			for (const target of [previous, next]) {
				if (target !== undefined) expect(numbers, where).toContain(target);
			}
			expect(
				items.flatMap((item) => (item.type === 'page' && item.current ? item.page : [])),
				where
			).toEqual(exists ? [page] : []);

			for (const [index, item] of items.entries()) {
				const [before, after] = [items[index - 1], items[index + 1]];
				if (item.type === 'page') {
					if (before?.type === 'page') expect(item.page, where).toBe(before.page + 1);
				} else if (before?.type === 'page' && after?.type === 'page') {
					expect(after.page - before.page, where).toBeGreaterThan(2);
				} else {
					throw new Error(`a gap needs a page on both sides, ${where}`);
				}
			}
		}
	}
});

test('a wrong page count throws', () => {
	for (const pageCount of [-1, 2.5, NaN, Infinity]) {
		expect(() => paginate(1, pageCount)).toThrow(RangeError);
	}
});
