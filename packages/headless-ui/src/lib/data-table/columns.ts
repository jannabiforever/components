/** A row needs an `id`, unique and stable, because selection remembers ids and not positions. */
export type DataTableRow = { readonly id: string | number };

/** A column that `columnsFor` made. */
export type DataTableColumn<Row, Value, Order> = {
	readonly header: string;
	readonly value: (row: Row) => Value;
	readonly order: Order;
};

/** Compares two values, as in `Array.sort`. */
export type Compare<Value> = (a: Value, b: Value) => number;

/**
 * Makes one column. `order` says how it sorts, because no order is guessed from the values:
 *
 * - `byText`, `byNumber` or `byDate`, if the column holds only that.
 * - Your own function, which compares two values. It never gets an empty one.
 * - `'none'`: the column cannot be sorted.
 */
export type MakeColumn<Row> = {
	<Value>(column: DataTableColumn<Row, Value, 'none'>): DataTableColumn<Row, Value, 'none'>;
	// For a function written in place: its parameters get their type from `value`.
	<Value>(
		column: DataTableColumn<Row, Value, Compare<NonNullable<NoInfer<Value>>>>
	): DataTableColumn<Row, Value, Compare<NonNullable<Value>>>;
	// For a function with types of its own, such as `byText`: `value` has to fit them.
	<Value extends Comparable | null | undefined, Comparable>(
		column: DataTableColumn<Row, Value, Compare<Comparable>>
	): DataTableColumn<Row, Value, Compare<Comparable>>;
};

/** Columns by id, in the order they are shown. An id like `1` would be moved to the front. */
export type DataTableColumns<Row> = {
	readonly [id: string]: {
		readonly header: string;
		readonly value: (row: Row) => unknown;
		readonly order: 'none' | Compare<never>;
	};
	readonly [id: number]: never;
};

export type ColumnId<Columns> = keyof Columns & string;

export type ColumnValue<Columns, Id extends keyof Columns> = Columns[Id] extends {
	readonly value: (row: never) => infer Value;
}
	? Value
	: never;

/** The columns whose `order` is not `'none'`. */
export type SortableId<Columns> = {
	[Id in ColumnId<Columns>]: Columns[Id] extends { readonly order: infer Order }
		? 'none' extends Order
			? never
			: Id
		: never;
}[ColumnId<Columns>];

/** The columns that hold text, which can be searched. */
export type TextColumnId<Columns> = {
	[Id in ColumnId<Columns>]: [NonNullable<ColumnValue<Columns, Id>>] extends [string] ? Id : never;
}[ColumnId<Columns>];

/** The rows that pass. For text it can be a string: the value contains it, in any letter case. */
export type ColumnFilter<Value> =
	| ((value: Value) => boolean)
	| ([NonNullable<Value>] extends [string] ? string : never);

export type DataTableFilters<Columns> = {
	readonly [Id in ColumnId<Columns>]?: ColumnFilter<ColumnValue<Columns, Id>> | undefined;
};

/**
 * Returns the function that makes the columns for one type of row.
 *
 * ```ts
 * const column = columnsFor<Payment>();
 * const columns = {
 *   email: column({ header: 'Email', value: (row) => row.email, order: byText }),
 *   status: column({
 *     header: 'Status',
 *     value: (row) => row.status,
 *     order: (a, b) => steps.indexOf(a) - steps.indexOf(b)
 *   })
 * };
 * ```
 */
export function columnsFor<Row extends DataTableRow>(): MakeColumn<Row> {
	return ((column: unknown) => column) as MakeColumn<Row>;
}
