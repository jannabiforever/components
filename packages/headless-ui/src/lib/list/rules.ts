/**
 * How a list of options reacts to keys and choices. Everything here is a pure function or a table,
 * and `rules/list.md` is written by running it.
 *
 * An option is *active* when keys act on it, and *chosen* when it is part of the value.
 */

/** One option. Add your own fields: they stay typed wherever the option comes back. */
export type ListItem<Value = unknown> = {
	readonly value: Value;
	/** What typing on the keyboard is matched against. */
	readonly label: string;
	/** Neither active nor chosen, whatever the input. */
	readonly disabled?: boolean | undefined;
};

export type ListGroup<Item extends ListItem> = {
	readonly label: string;
	readonly items: readonly Item[];
};

/** Options, with or without groups around them. */
export type ListEntries<Item extends ListItem> = readonly (Item | ListGroup<Item>)[];

/**
 * The option type inside a list written as an array of options and groups.
 *
 * Make a component generic over the entry and take `options: readonly Entry[]`. Generic over the
 * option instead, TypeScript takes the values from the first group and rejects the others.
 */
export type ListItemOf<Entry, Item extends ListItem = ListItem> = Entry extends Item
	? Entry
	: Entry extends { readonly items: readonly (infer Inner extends Item)[] }
		? Inner
		: never;

export function isListGroup<Item extends ListItem>(
	entry: Item | ListGroup<Item>
): entry is ListGroup<Item> {
	return 'items' in entry && !('value' in entry);
}

/** The options alone, in the order they are shown. */
export function listItemsOf<Item extends ListItem>(entries: ListEntries<Item>): Item[] {
	return entries.flatMap((entry) => (isListGroup(entry) ? entry.items : [entry]));
}

/** Where the active option goes. */
export type ListMove = 'next' | 'previous' | 'first' | 'last' | 'pagenext' | 'pageprevious';

/** What `next` on the last option and `previous` on the first do. */
export type ListEnds = 'stop' | 'wrap';

/**
 * Where the keyboard focus is while the list is used:
 * - `list`: on something that takes no text, so letters search the list
 * - `text`: in a text field, which keeps letters, Home and End for itself
 */
export type ListFocus = 'list' | 'text';

/** The keys that move the active option, without modifiers. */
export const listKeys = {
	list: {
		ArrowDown: 'next',
		ArrowUp: 'previous',
		Home: 'first',
		End: 'last',
		PageDown: 'pagenext',
		PageUp: 'pageprevious'
	},
	text: {
		ArrowDown: 'next',
		ArrowUp: 'previous',
		PageDown: 'pagenext',
		PageUp: 'pageprevious'
	}
} as const satisfies Record<ListFocus, Readonly<Record<string, ListMove>>>;

export const LIST_PAGE = 10;

/**
 * The index to make active, or -1 if every option is disabled. Disabled options are passed over.
 * With no active option (-1), `next` starts at the first and `previous` at the last.
 */
export function moveInList(
	items: readonly ListItem[],
	active: number,
	move: ListMove,
	ends: ListEnds
): number {
	const enabled = items.flatMap((item, index) => (item.disabled ? [] : [index]));
	const first = enabled[0] ?? -1;
	const last = enabled.at(-1) ?? -1;
	const after = enabled.find((index) => index > active);
	const before = enabled.findLast((index) => index < active);

	switch (move) {
		case 'first':
			return first;
		case 'last':
			return last;
		case 'next':
			return after ?? (ends === 'wrap' ? first : last);
		case 'previous':
			if (active === -1) return last;
			return before ?? (ends === 'wrap' ? last : first);
		// A page never wraps: jumping past the end by accident would lose your place.
		case 'pagenext':
			return enabled.find((index) => index >= Math.max(active, 0) + LIST_PAGE) ?? last;
		case 'pageprevious':
			if (active === -1) return last;
			return enabled.findLast((index) => index <= active - LIST_PAGE) ?? first;
	}
}

/** What choosing the chosen option of a single choice does. */
export type ChooseAgain = 'keep' | 'clear';

/** The new value of a list where one option is chosen. Only `clear` can give `undefined`. */
export function chooseOne<Value>(current: Value | undefined, value: NoInfer<Value>, again: 'keep'): Value;
export function chooseOne<Value>(
	current: Value | undefined,
	value: NoInfer<Value>,
	again: ChooseAgain
): Value | undefined;
export function chooseOne<Value>(
	current: Value | undefined,
	value: NoInfer<Value>,
	again: ChooseAgain
): Value | undefined {
	return again === 'clear' && current === value ? undefined : value;
}

/** The new value of a list where many can be chosen: adds the value at the end, or removes it. */
export function chooseMany<Value>(current: readonly Value[], value: NoInfer<Value>): Value[] {
	return current.includes(value)
		? current.filter((other) => other !== value)
		: [...current, value];
}
