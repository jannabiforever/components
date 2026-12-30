import type { Compare } from './columns.js';
import type { DataTableRules, SortDirection } from './rules.js';

type Value<Row> = { readonly value: (row: Row) => unknown };

const isEmpty = (value: unknown) =>
	value === null ||
	value === undefined ||
	value === '' ||
	(typeof value === 'number' && Number.isNaN(value)) ||
	(value instanceof Date && Number.isNaN(value.getTime()));

// macOS can give Hangul and accents in parts, which look the same but are not equal.
const fold = (text: string) => text.normalize().toLowerCase();

/** The rows that pass every filter. A filter that is `undefined` or `''` lets every row through. */
export function filterRows<Row>(
	rows: readonly Row[],
	filters: readonly (Value<Row> & {
		readonly filter: string | ((value: never) => boolean) | undefined;
	})[]
): readonly Row[] {
	const tests = filters.flatMap(({ value, filter }) => {
		if (!filter) return [];
		if (typeof filter === 'function') return [(row: Row) => filter(value(row) as never)];
		const wanted = fold(filter);
		return [(row: Row) => fold(String(value(row) ?? '')).includes(wanted)];
	});
	return tests.length ? rows.filter((row) => tests.every((test) => test(row))) : rows;
}

/** Sorts a copy. Rows that are equal keep the order of the data, in both directions. */
export function sortRows<Row>(
	rows: readonly Row[],
	{ value, order }: Value<Row> & { readonly order: Compare<never> },
	direction: SortDirection,
	emptyValues: DataTableRules['emptyValues']
): readonly Row[] {
	const sign = direction === 'asc' ? 1 : -1;
	const emptySign = emptyValues === 'first' ? -1 : 1;
	return rows
		.map((row) => {
			const key = value(row);
			return { row, key: key as never, empty: isEmpty(key) };
		})
		.sort((a, b) =>
			a.empty || b.empty
				? (Number(a.empty) - Number(b.empty)) * emptySign
				: order(a.key, b.key) * sign
		)
		.map(({ row }) => row);
}

/** @throws {RangeError} when `pageSize` is not a whole number of 1 or more, or `Infinity` */
export function countPages(rowCount: number, pageSize: number): number {
	if (pageSize !== Infinity && !(Number.isInteger(pageSize) && pageSize > 0)) {
		throw new RangeError(`pageSize must be a whole number of 1 or more, or Infinity, not ${pageSize}`);
	}
	return Math.max(1, Math.ceil(rowCount / pageSize));
}

/** Moves a page into range. Pages count from 1, and there is always one, even with no rows. */
export const clampPage = (page: number, pageCount: number) =>
	Math.min(Math.max(Math.trunc(page) || 1, 1), pageCount);

export function pageOf<Row>(rows: readonly Row[], page: number, pageSize: number): readonly Row[] {
	return pageSize === Infinity ? rows : rows.slice((page - 1) * pageSize, page * pageSize);
}
