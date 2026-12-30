// Tests the pure part of headless-ui/data-table, which has no test setup of its own yet, and writes
// headless-ui/rules/data-table.md by running it. No browser is opened. To rewrite the page:
// pnpm exec playwright test data-table.rules --project=chromium --update-snapshots=all
// @ts-ignore the types of Node are not installed
import { readFileSync, writeFileSync } from 'node:fs';
// @ts-ignore the types of Node are not installed
import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';
import { byDate, byNumber, byText } from '../../headless-ui/src/lib/data-table/order.js';
import {
	clampPage,
	countPages,
	filterRows,
	pageOf,
	sortRows
} from '../../headless-ui/src/lib/data-table/pipeline.js';
import {
	nextDirection,
	selectAllState,
	type DataTableRules
} from '../../headless-ui/src/lib/data-table/rules.js';

const self = <T>(value: T) => value;

test('rules/data-table.md matches the code', ({}, info) => {
	const cycles: DataTableRules['sortCycle'][] = [
		['asc', 'desc'],
		['desc', 'asc'],
		['asc', 'desc', 'none'],
		['desc', 'asc', 'none']
	];
	const values = ['b', undefined, 'a'];
	const sorted = (direction: 'asc' | 'desc', empty: 'first' | 'last') =>
		sortRows(values, { value: self, order: byText }, direction, empty)
			.map((value) => value ?? '(empty)')
			.join(', ');
	const all = (ids: string[], selected: string[]) => selectAllState(ids, new Set(selected));

	const page = [
		'<!-- Written by ui/tests/data-table.rules.spec.ts, which says how. Do not edit. -->',
		'',
		'# Data table',
		'',
		'Rows are filtered, then sorted, then cut into pages.',
		'',
		'## A press on a header',
		'',
		'Only one column sorts at a time. `none` is the order of the data.',
		'',
		'| `sortCycle` | From `none`, or another column | From `asc` | From `desc` |',
		'| --- | --- | --- | --- |',
		...cycles.map((cycle) => {
			const [none, asc, desc] = (['none', 'asc', 'desc'] as const).map((current) =>
				nextDirection(cycle, current)
			);
			return `| ${cycle.join(', ')} | ${none} | ${asc} | ${desc} |`;
		}),
		'',
		'## Rows without a value',
		'',
		"`null`, `undefined`, `''`, `NaN` and an invalid date are empty. The data here is b, (empty), a. Rows that compare as equal keep the order of the data, in both directions.",
		'',
		'| `emptyValues` | `asc` | `desc` |',
		'| --- | --- | --- |',
		...(['first', 'last'] as const).map(
			(empty) => `| ${empty} | ${sorted('asc', empty)} | ${sorted('desc', empty)} |`
		),
		'',
		'## Select all',
		'',
		'`selectAll` decides which rows it is about: `page` is the rows on this page, `filtered` is every row that passes the filters. Pressing it selects them, or unselects them if all are selected. No other row changes.',
		'',
		'| Of these rows, selected are | It shows |',
		'| --- | --- |',
		`| none | ${all(['a', 'b'], ['c'])} |`,
		`| a part | ${all(['a', 'b'], ['a'])} |`,
		`| every one | ${all(['a', 'b'], ['a', 'b', 'c'])} |`,
		`| there are no rows | ${all([], ['a'])} |`,
		'',
		'## What else changes',
		'',
		'| When | Choice | Then |',
		'| --- | --- | --- |',
		'| A filter is set | `afterFilter: first-page` | Page 1 |',
		'| A filter is set | `afterFilter: same-page` | The page stays, or is the last one if there are fewer |',
		'| The sort is set | `afterSort: first-page` | Page 1 |',
		'| The sort is set | `afterSort: same-page` | The page stays |',
		'| A filter hides a selected row | `hiddenSelection: keep` | It stays selected and is counted |',
		'| A filter hides a selected row | `hiddenSelection: drop` | It is unselected, also when it comes back |',
		'| The page or sort changes | always | Selection stays |',
		'| A selected row leaves the data | always | It is not counted, but is selected if it comes back |',
		'| A column is hidden | always | Its sort and filter stay |',
		'| The last visible column is hidden | always | Nothing |',
		''
	].join('\n');

	const file = fileURLToPath(new URL('../../headless-ui/rules/data-table.md', import.meta.url));
	if (info.config.updateSnapshots === 'all') writeFileSync(file, page);
	expect(readFileSync(file, 'utf8')).toBe(page);
});

test('orders text, numbers and dates', () => {
	const sort = <T>(values: T[], order: (a: never, b: never) => number) =>
		sortRows(values, { value: self, order }, 'asc', 'last');
	expect(sort(['INV10', 'b', 'INV2', 'A', '나', '가'], byText)).toEqual([
		'A',
		'b',
		'INV2',
		'INV10',
		'가',
		'나'
	]);
	expect(sort([10, NaN, -1, Infinity, 2], byNumber)).toEqual([-1, 2, 10, Infinity, NaN]);
	const [early, late] = [new Date(0), new Date(1)];
	expect(sort([late, new Date(NaN), early], byDate).slice(0, 2)).toEqual([early, late]);
});

test('equal rows keep the order of the data, and the data is not changed', () => {
	const rows = [
		{ id: 1, team: 'b' },
		{ id: 2, team: 'a' },
		{ id: 3, team: 'b' }
	];
	const ids = (direction: 'asc' | 'desc') =>
		sortRows(rows, { value: (row) => row.team, order: byText }, direction, 'last').map(
			({ id }) => id
		);
	expect(ids('asc')).toEqual([2, 1, 3]);
	expect(ids('desc')).toEqual([1, 3, 2]);
	expect(rows.map(({ id }) => id)).toEqual([1, 2, 3]);
});

test('a row has to pass every filter, and text is found in any case or form', () => {
	const rows = ['Ada', 'adam', '한글', null];
	const search = (filter: string | ((value: string | null) => boolean) | undefined) =>
		filterRows(rows, [{ value: self, filter }]);
	expect(search('ADA')).toEqual(['Ada', 'adam']);
	expect(search('한글'.normalize('NFD'))).toEqual(['한글']);
	expect(search('null')).toEqual([]);
	expect(search('')).toBe(rows);
	expect(search(undefined)).toBe(rows);
	expect(search((value) => value === null)).toEqual([null]);
	const both = [
		{ value: self, filter: 'ada' },
		{ value: self, filter: (value: string | null) => value?.length === 4 }
	];
	expect(filterRows(rows, both)).toEqual(['adam']);
});

test('pages cover every row once', () => {
	const rows = [1, 2, 3, 4, 5];
	expect([1, 2, 3].map((page) => pageOf(rows, page, 2))).toEqual([[1, 2], [3, 4], [5]]);
	expect(countPages(5, 2)).toBe(3);
	expect(countPages(4, 2)).toBe(2);
	expect(countPages(0, 2)).toBe(1);
	expect(countPages(5, Infinity)).toBe(1);
	expect(countPages(0, Infinity)).toBe(1);
	expect(pageOf(rows, 1, Infinity)).toEqual(rows);
	expect([0, 2, 9, NaN].map((page) => clampPage(page, 3))).toEqual([1, 2, 3, 1]);
	for (const size of [0, -1, 1.5, NaN]) expect(() => countPages(5, size)).toThrow(RangeError);
});
