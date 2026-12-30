import type { Snippet } from 'svelte';
import type { HTMLAttributes, HTMLInputAttributes, HTMLTableAttributes } from 'svelte/elements';
import type {
	ColumnId,
	ColumnValue,
	DataTableColumns,
	DataTableHandle,
	DataTableRow,
	TextColumnId
} from '@jannabiforever/headless-ui/data-table';
import type { TableAlign } from '../table/index.js';

/** Columns whose value can be shown as it is. Any other kind needs a cell. */
type PlainId<Columns> = {
	[Id in ColumnId<Columns>]: ColumnValue<Columns, Id> extends string | number | null | undefined
		? Id
		: never;
}[ColumnId<Columns>];

type Cells<Row, Columns> = {
	readonly [Id in Exclude<ColumnId<Columns>, PlainId<Columns>>]: Snippet<[row: Row]>;
} & { readonly [Id in PlainId<Columns>]?: Snippet<[row: Row]> | undefined };

type CellsProp<Row, Columns> =
	Record<never, never> extends Cells<Row, Columns>
		? {
				/** Draws a column in your own way. Text and numbers are shown as they are without one. */
				cells?: Cells<Row, Columns> | undefined;
			}
		: {
				/** Draws a column. Needed for each column that is not text or a number. */
				cells: Cells<Row, Columns>;
			};

/** Other props go to the `table` element. */
export type DataTableProps<
	Row extends DataTableRow,
	Columns extends DataTableColumns<Row>
> = Omit<HTMLTableAttributes, 'align' | 'children' | 'aria-label' | 'aria-labelledby'> & {
	/** What `useDataTable` returned. */
	of: DataTableHandle<Row, Columns>;
	/** Names the table for screen readers. */
	label: string;
	/** Adds a checkbox to each row, with this name, such as `Select ada@example.com`. */
	selectLabel?: ((row: Row) => string) | undefined;
	/** The checkbox in the header. `Select all rows on this page` or `Select all rows` if left out. */
	selectAllLabel?: string | undefined;
	/** The column that names its row, such as the email. Screen readers read it before each cell. */
	rowHeader?: ColumnId<Columns> | undefined;
	/** `start` for a column you leave out. */
	align?: { readonly [Id in ColumnId<Columns>]?: TableAlign | undefined } | undefined;
	/** Shown when there are no rows. `No results` if left out. */
	empty?: Snippet | undefined;
} & CellsProp<Row, Columns>;

/** Other props go to the `input` element. */
export type DataTableSearchProps<
	Row extends DataTableRow,
	Columns extends DataTableColumns<Row>
> = Omit<HTMLInputAttributes, 'type' | 'value' | 'aria-label'> & {
	/** What `useDataTable` returned. */
	of: DataTableHandle<Row, Columns>;
	/** The column to search. It has to hold text. */
	column: NoInfer<TextColumnId<Columns>>;
	/** Names the field, and is its placeholder. */
	label: string;
};

/** Other props go to the button. */
export type DataTableColumnsMenuProps<
	Row extends DataTableRow,
	Columns extends DataTableColumns<Row>
> = Omit<
	HTMLAttributes<HTMLButtonElement>,
	'children'
> & {
	/** What `useDataTable` returned. */
	of: DataTableHandle<Row, Columns>;
	/** `Columns` if left out. */
	label?: string | undefined;
};

/** Other props go to the `div` around the parts. */
export type DataTablePagesProps<
	Row extends DataTableRow,
	Columns extends DataTableColumns<Row>
> = Omit<HTMLAttributes<HTMLDivElement>, 'children'> & {
	/** What `useDataTable` returned. */
	of: DataTableHandle<Row, Columns>;
	/** Read out when it changes. `24 results, page 1 of 3` if left out. */
	statusText?: ((status: { results: number; page: number; pageCount: number }) => string) | undefined;
	/** Shown when a row is selected, on any page. `2 selected` if left out. */
	selectedText?: ((count: number) => string) | undefined;
	/** `Previous page` if left out. */
	previousLabel?: string | undefined;
	/** `Next page` if left out. */
	nextLabel?: string | undefined;
};
