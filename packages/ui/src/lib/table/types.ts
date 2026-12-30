import type { Snippet } from 'svelte';
import type {
	HTMLAttributes,
	HTMLTableAttributes,
	HTMLTdAttributes,
	HTMLThAttributes
} from 'svelte/elements';

/** `start` and `end` follow the text direction. */
export type TableAlign = 'start' | 'center' | 'end';

/** `col` heads the cells below it, `row` the cells beside it. */
export type TableHeadScope = 'col' | 'row' | 'colgroup' | 'rowgroup';

/**
 * Props go to the `table` element. A table wider than its place scrolls sideways in a wrapper.
 *
 * Name every table with a `TableCaption`, `aria-label` or `aria-labelledby`: the wrapper takes the
 * same name when it scrolls and becomes a tab stop.
 */
export interface TableProps extends HTMLTableAttributes {
	children: Snippet;
}

/** Goes first inside `Table`, as in HTML, and is drawn below the rows. */
export interface TableCaptionProps extends HTMLAttributes<HTMLElement> {
	children: Snippet;
}

export interface TableHeaderProps extends HTMLAttributes<HTMLTableSectionElement> {
	children: Snippet;
}

export interface TableBodyProps extends HTMLAttributes<HTMLTableSectionElement> {
	children: Snippet;
}

export interface TableFooterProps extends HTMLAttributes<HTMLTableSectionElement> {
	children: Snippet;
}

/**
 * `data-state="selected"` or `aria-selected="true"` gives the selected look.
 * `aria-selected` only has a meaning in a table with `role="grid"` or `role="treegrid"`.
 */
export interface TableRowProps extends HTMLAttributes<HTMLTableRowElement> {
	children: Snippet;
}

export interface TableHeadProps extends Omit<HTMLThAttributes, 'align' | 'scope'> {
	/** `col` unless stated. A header at the start of a body row needs `row`. */
	scope?: TableHeadScope | undefined;
	align?: TableAlign | undefined;
	/** Required: for a column with no visible title, pass `VisuallyHidden` text. */
	children: Snippet;
}

export interface TableCellProps extends Omit<HTMLTdAttributes, 'align'> {
	align?: TableAlign | undefined;
}
