import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';

type SharedProps = Omit<
	HTMLAttributes<HTMLElement>,
	'aria-label' | 'aria-labelledby' | 'children' | 'role'
> & {
	/** What is split into pages, such as `Orders`. Screen readers add that it is navigation. */
	label: string;
	/** The current page, counting from 1. If there is no such page, none is marked as current. */
	page: number;
	/** Nothing is shown when this is 0. It throws when this is not a whole number, or is negative. */
	pageCount: number;
	/** `Previous` unless you say otherwise. Only the arrow is visible on a narrow screen. */
	previousLabel?: string | undefined;
	/** `Next` unless you say otherwise. Only the arrow is visible on a narrow screen. */
	nextLabel?: string | undefined;
};

/** Buttons, for pages without an address of their own. */
export type PaginationProps = SharedProps & {
	/** Runs when another page is chosen. Set `page` here, because it does not change by itself. */
	onpagechange: (page: number) => void;
};

/** Links, for pages with an address. They also work before JavaScript loads. */
export type LinkPaginationProps = SharedProps & {
	/** The address of a page. */
	href: (page: number) => string;
};

/** Internal: the parts around the buttons or links. */
export type PaginationFrameProps = SharedProps & {
	/** The button or link for a page number. */
	number: Snippet<[page: number, attributes: { class: string; 'aria-current': 'page' | undefined }]>;
	/** The previous or next button or link. `to` is `undefined` when there is no such page. */
	step: Snippet<[to: number | undefined, label: string, content: Snippet]>;
};
