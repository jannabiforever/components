export type PageItem =
	| { type: 'page'; page: number; current: boolean }
	/** Two or more pages that are left out, before or after the current one. */
	| { type: 'gap'; side: 'before' | 'after' };

export type Pages = {
	/** In reading order. Empty when there are no pages. */
	items: PageItem[];
	/** Where the previous button goes, or `undefined` when there is nothing before. */
	previous: number | undefined;
	/** Where the next button goes, or `undefined` when there is nothing after. */
	next: number | undefined;
};

/**
 * Which pages to show, counting from 1. `rules/pagination.md` lists what it returns.
 *
 * It always shows the first and last page and the neighbours of the current one. The number of
 * items never changes while paging, so the next button stays under the pointer.
 *
 * A page that does not exist, as from an old link, is not moved into range: no item is current, and
 * the pages nearest to it are shown. A page that is not a whole number counts as before the first.
 *
 * @throws {RangeError} when `pageCount` is not a whole number of 0 or more
 */
export function paginate(page: number, pageCount: number): Pages {
	if (!Number.isInteger(pageCount) || pageCount < 0) {
		throw new RangeError(`pageCount must be a whole number of 0 or more, not ${pageCount}`);
	}
	const at = Number.isInteger(page) ? page : 0;
	const show = (page: number): PageItem => ({ type: 'page', page, current: page === at });

	return {
		items: shownPages(at, pageCount).map((item) =>
			typeof item === 'number' ? show(item) : { type: 'gap', side: item }
		),
		previous: at > 1 && pageCount > 0 ? Math.min(at - 1, pageCount) : undefined,
		next: at < pageCount ? Math.max(at + 1, 1) : undefined
	};
}

function shownPages(at: number, pageCount: number): (number | 'before' | 'after')[] {
	if (pageCount <= 7) return Array.from({ length: pageCount }, (_, index) => index + 1);

	// Three pages in the middle. Beside each end is a gap, or the page itself if it hides only that.
	const middle = Math.min(Math.max(at, 4), pageCount - 3);
	return [
		1,
		middle === 4 ? 2 : 'before',
		middle - 1,
		middle,
		middle + 1,
		middle === pageCount - 3 ? pageCount - 1 : 'after',
		pageCount
	];
}
