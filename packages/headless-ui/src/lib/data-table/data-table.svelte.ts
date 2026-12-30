import type {
	ColumnFilter,
	ColumnId,
	ColumnValue,
	DataTableColumns,
	DataTableFilters,
	DataTableRow,
	SortableId
} from './columns.js';
import { clampPage, countPages, filterRows, pageOf, sortRows } from './pipeline.js';
import {
	nextDirection,
	selectAllState,
	type DataTableRules,
	type SelectAllState,
	type SortDirection
} from './rules.js';

export type DataTableOptions<Row> = DataTableRules & {
	readonly rows: readonly Row[];
	/** Rows on a page, 1 or more. `Infinity` puts them all on one page. */
	readonly pageSize: number;
};

export type DataTableSort<Columns> = {
	readonly column: SortableId<Columns>;
	readonly direction: SortDirection;
};

/** The state of one table, and the rows it leads to: filtered, then sorted, then cut into pages. */
export class DataTableHandle<Row extends DataTableRow, Columns extends DataTableColumns<Row>> {
	readonly columns: Columns;
	/** The id of every column, hidden or not, in order. */
	readonly columnIds: readonly ColumnId<Columns>[];
	readonly #options: () => DataTableOptions<Row>;

	#sort: DataTableSort<Columns> | undefined = $state.raw();
	#filters: DataTableFilters<Columns> = $state.raw({});
	#page = $state(1);
	#hidden: ReadonlySet<string> = $state.raw(new Set());
	#selected: ReadonlySet<Row['id']> = $state.raw(new Set());

	/** Every row that passes the filters, in the order of the data. */
	readonly filteredRows: readonly Row[] = $derived.by(() => this.#filter());
	/** The same rows, sorted. */
	readonly sortedRows: readonly Row[] = $derived.by(() => {
		const sort = this.#sort;
		const column = sort && this.#column(sort.column);
		if (!column || column.order === 'none') return this.filteredRows;
		const { value, order } = column;
		return sortRows(this.filteredRows, { value, order }, sort.direction, this.options.emptyValues);
	});
	/** 1 or more, even with no rows. */
	readonly pageCount: number = $derived.by(() =>
		countPages(this.filteredRows.length, this.options.pageSize)
	);
	/** The rows to show. */
	readonly pageRows: readonly Row[] = $derived.by(() =>
		pageOf(this.sortedRows, this.page, this.options.pageSize)
	);
	readonly visibleColumns: readonly ColumnId<Columns>[] = $derived.by(() =>
		this.columnIds.filter((id) => !this.#hidden.has(id))
	);
	/** In the order of the data. Includes rows on other pages, but no row that has left the data. */
	readonly selectedRows: readonly Row[] = $derived.by(() => {
		const { hiddenSelection, rows } = this.options;
		const from = hiddenSelection === 'keep' ? rows : this.filteredRows;
		return from.filter((row) => this.#selected.has(row.id));
	});
	readonly #selectedIds: ReadonlySet<Row['id']> = $derived.by(
		() => new Set(this.selectedRows.map((row) => row.id))
	);
	readonly #selectAllIds: readonly Row['id'][] = $derived.by(() =>
		(this.options.selectAll === 'page' ? this.pageRows : this.filteredRows).map((row) => row.id)
	);
	/** What the "select all" checkbox shows: all, some or none of the rows it is about. */
	readonly allSelected: SelectAllState = $derived.by(() =>
		selectAllState(this.#selectAllIds, this.#selectedIds)
	);

	constructor(columns: Columns, options: () => DataTableOptions<Row>) {
		this.columns = columns;
		this.columnIds = Object.keys(columns) as ColumnId<Columns>[];
		this.#options = options;
	}

	// Without its own type: inside this class TypeScript cannot tell what `Columns` holds.
	#column(id: string): DataTableColumns<Row>[string] {
		return (this.columns as DataTableColumns<Row>)[id]!;
	}

	get options() {
		return this.#options();
	}

	/** `undefined` is the order of the data. Setting it follows `afterSort`. */
	get sort() {
		return this.#sort;
	}
	set sort(sort: DataTableSort<Columns> | undefined) {
		this.#sort = sort;
		if (this.options.afterSort === 'first-page') this.#page = 1;
	}

	isSortable(column: ColumnId<Columns>): column is SortableId<Columns> {
		return this.#column(column).order !== 'none';
	}

	directionOf(column: ColumnId<Columns>): SortDirection | 'none' {
		return this.#sort?.column === column ? this.#sort.direction : 'none';
	}

	/** Does what a press on the header does: goes to the next step of `sortCycle`. */
	pressHeader(column: SortableId<Columns>) {
		const direction = nextDirection(this.options.sortCycle, this.directionOf(column));
		this.sort = direction === 'none' ? undefined : { column, direction };
	}

	get filters() {
		return this.#filters;
	}

	/** `undefined` or `''` removes the filter. Follows `afterFilter` and `hiddenSelection`. */
	setFilter<Id extends ColumnId<Columns>>(
		column: Id,
		filter: ColumnFilter<ColumnValue<Columns, Id>> | undefined
	) {
		this.#filters = { ...this.#filters, [column]: filter };
		const { afterFilter, hiddenSelection, rows } = this.options;
		if (afterFilter === 'first-page') this.#page = 1;
		if (hiddenSelection === 'drop') {
			const shown = new Set(this.#filter());
			const hidden = new Set(rows.filter((row) => !shown.has(row)).map((row) => row.id));
			this.#selected = new Set([...this.#selected].filter((id) => !hidden.has(id)));
		}
	}

	#filter() {
		// Each filter was typed by its own column in `setFilter`, which a loop cannot follow.
		const filters = this.#filters as Record<string, string | ((value: never) => boolean)>;
		return filterRows(
			this.options.rows,
			this.columnIds.map((id) => ({ value: this.#column(id).value, filter: filters[id] }))
		);
	}

	/** Counts from 1. A page past the last one shows the last one. */
	get page() {
		return clampPage(this.#page, this.pageCount);
	}
	set page(page: number) {
		this.#page = page;
	}

	isVisible(column: ColumnId<Columns>) {
		return !this.#hidden.has(column);
	}

	/** Its sort and filter stay. Does not hide the last column that is visible. */
	setVisible(column: ColumnId<Columns>, visible: boolean) {
		const hidden = new Set(this.#hidden);
		if (visible) hidden.delete(column);
		else hidden.add(column);
		if (hidden.size < this.columnIds.length) this.#hidden = hidden;
	}

	/** The ids of `selectedRows`. */
	get selected(): ReadonlySet<Row['id']> {
		return this.#selectedIds;
	}
	set selected(ids: ReadonlySet<Row['id']>) {
		this.#selected = ids;
	}

	setSelected(id: Row['id'], selected: boolean) {
		this.#select([id], selected);
	}

	/** Selects or unselects the rows that `selectAll` names. Leaves every other row as it is. */
	setAllSelected(selected: boolean) {
		this.#select(this.#selectAllIds, selected);
	}

	#select(ids: readonly Row['id'][], selected: boolean) {
		const next = new Set(this.#selected);
		for (const id of ids) {
			if (selected) next.add(id);
			else next.delete(id);
		}
		this.#selected = next;
	}
}

/**
 * Makes the state of a table. Call it while a component initialises.
 *
 * ```ts
 * const table = useDataTable(columns, () => ({
 *   rows: payments,
 *   pageSize: 10,
 *   sortCycle: ['asc', 'desc', 'none'],
 *   emptyValues: 'last',
 *   selectAll: 'page',
 *   hiddenSelection: 'keep',
 *   afterFilter: 'first-page',
 *   afterSort: 'first-page'
 * }));
 * table.sort = { column: 'email', direction: 'asc' };
 * ```
 */
export function useDataTable<Row extends DataTableRow, Columns extends DataTableColumns<Row>>(
	columns: Columns & DataTableColumns<Row>,
	options: () => DataTableOptions<Row>
) {
	return new DataTableHandle<Row, Columns>(columns, options);
}
