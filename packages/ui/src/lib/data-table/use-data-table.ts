import {
	useDataTable as useHeadless,
	type DataTableColumns,
	type DataTableOptions,
	type DataTableRow,
	type DataTableRules
} from '@jannabiforever/headless-ui/data-table';

/** What `useDataTable` picks for the rules you leave out. */
export const dataTableDefaults = {
	sortCycle: ['asc', 'desc', 'none'],
	emptyValues: 'last',
	selectAll: 'page',
	hiddenSelection: 'keep',
	afterFilter: 'first-page',
	afterSort: 'first-page'
} as const satisfies DataTableRules;

type Options<Row> = Pick<DataTableOptions<Row>, 'rows' | 'pageSize'> & Partial<DataTableRules>;

/**
 * Makes the state of a table, for the `of` prop of each part. Call it while a component initialises.
 *
 * ```ts
 * const table = useDataTable(columns, () => ({ rows: payments, pageSize: 10 }));
 * ```
 */
export function useDataTable<Row extends DataTableRow, Columns extends DataTableColumns<Row>>(
	columns: Columns & DataTableColumns<Row>,
	options: () => Options<Row>
) {
	return useHeadless<Row, Columns>(columns, () => ({ ...dataTableDefaults, ...options() }));
}
