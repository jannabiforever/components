export type SortDirection = 'asc' | 'desc';

/** Every choice that decides how the table behaves. None has a default here. */
export type DataTableRules = {
	/**
	 * What each press on the same header goes to, in turn. The first is where a new column starts.
	 * `none` is the order of the data.
	 */
	readonly sortCycle:
		| readonly ['asc', 'desc']
		| readonly ['desc', 'asc']
		| readonly ['asc', 'desc', 'none']
		| readonly ['desc', 'asc', 'none'];
	/** Where rows without a value go, in both directions: `null`, `undefined`, `''` and `NaN`. */
	readonly emptyValues: 'first' | 'last';
	/** What "select all" means: the rows on this page, or every row that passes the filters. */
	readonly selectAll: 'page' | 'filtered';
	/** Whether a selected row that a filter hides stays selected. */
	readonly hiddenSelection: 'keep' | 'drop';
	readonly afterFilter: 'first-page' | 'same-page';
	readonly afterSort: 'first-page' | 'same-page';
};

/** The direction after a press on a header that is now `current`. */
export function nextDirection(
	cycle: DataTableRules['sortCycle'],
	current: SortDirection | 'none'
): SortDirection | 'none' {
	const steps: readonly (SortDirection | 'none')[] = cycle;
	return steps[(steps.indexOf(current) + 1) % steps.length]!;
}

export type SelectAllState = 'all' | 'some' | 'none';

/** What the "select all" checkbox shows for the ids it is about. */
export function selectAllState<Id>(ids: readonly Id[], selected: ReadonlySet<Id>): SelectAllState {
	const count = ids.filter((id) => selected.has(id)).length;
	return count === 0 ? 'none' : count === ids.length ? 'all' : 'some';
}
