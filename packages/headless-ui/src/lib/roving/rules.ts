/**
 * The rules for moving through a group of items with the keyboard, such as tabs, radios, toolbar
 * buttons or menu items. Nothing here touches the DOM, so a list that keeps focus in a text field
 * and only marks an item (`aria-activedescendant`) can use the same rules.
 *
 * `rules/roving.md` is written by running these.
 */
import type { Direction } from '../direction/rules.js';

/** The keys that move. With `both`, all four arrows do, so they cannot do anything else. */
export type RovingAxis = 'horizontal' | 'vertical' | 'both';

export type RovingMove = 'next' | 'previous' | 'first' | 'last';

/**
 * Every choice that decides how a group moves. None has a default here, so a component that uses
 * the group has to state each one.
 */
export type RovingRules = {
	readonly axis: RovingAxis;
	/** Moving past the last or first item goes to the other end, or does nothing. */
	readonly ends: 'wrap' | 'stop';
	/**
	 * Whether disabled items are passed over, or can be reached so that people learn they exist. An
	 * item with the native `disabled` attribute can never take focus, so it is always passed over:
	 * use `aria-disabled` with `reach`.
	 */
	readonly disabledItems: 'skip' | 'reach';
	/** Where Tab enters the group: at the current item (the selected tab), or where focus last was. */
	readonly entry: 'current' | 'last-focused';
};

export type RovingItemState = {
	readonly disabled: boolean;
	/** The selected or checked item. If several are, the first one counts. */
	readonly current: boolean;
};

const horizontal = {
	ltr: { ArrowRight: 'next', ArrowLeft: 'previous' },
	rtl: { ArrowRight: 'previous', ArrowLeft: 'next' }
} as const;
const vertical = { ArrowDown: 'next', ArrowUp: 'previous' } as const;
const ends = { Home: 'first', End: 'last' } as const;

/** What each key does. A key that is not listed is left to the browser. */
export const rovingKeys = {
	horizontal: {
		ltr: { ...horizontal.ltr, ...ends },
		rtl: { ...horizontal.rtl, ...ends }
	},
	vertical: {
		ltr: { ...vertical, ...ends },
		rtl: { ...vertical, ...ends }
	},
	both: {
		ltr: { ...horizontal.ltr, ...vertical, ...ends },
		rtl: { ...horizontal.rtl, ...vertical, ...ends }
	}
} as const satisfies Record<RovingAxis, Record<Direction, Readonly<Record<string, RovingMove>>>>;

/** The move for a key, or `undefined` if the key is not for the group. */
export function moveForKey(
	axis: RovingAxis,
	direction: Direction,
	key: string
): RovingMove | undefined {
	const keys: Readonly<Record<string, RovingMove>> = rovingKeys[axis][direction];
	return Object.hasOwn(keys, key) ? keys[key] : undefined;
}

/**
 * The item a move goes to, or `undefined` if it goes nowhere. `items` are in the order they are
 * shown. If `from` is not among them, `next` starts at the first and `previous` at the last.
 */
export function moveTarget<Item extends Pick<RovingItemState, 'disabled'>>(
	rules: Pick<RovingRules, 'ends' | 'disabledItems'>,
	items: readonly Item[],
	from: Item | undefined,
	move: RovingMove
): Item | undefined {
	const reachable = (item: Item) => canReach(rules, item);
	if (move === 'first') return items.find(reachable);
	if (move === 'last') return items.findLast(reachable);

	const index = from ? items.indexOf(from) : -1;
	const before = items.slice(0, Math.max(index, 0));
	const after = items.slice(index + 1);
	const wrap = rules.ends === 'wrap' || index === -1;
	return move === 'next'
		? (after.find(reachable) ?? (wrap ? before.find(reachable) : undefined))
		: (before.findLast(reachable) ?? (wrap ? after.findLast(reachable) : undefined));
}

/**
 * The one item that Tab stops at. `focused` is the item with focus. For `last-focused`, it stays
 * set after focus leaves.
 */
export function tabStop<Item extends RovingItemState>(
	rules: Pick<RovingRules, 'disabledItems'>,
	items: readonly Item[],
	focused: Item | undefined
): Item | undefined {
	const reachable = items.filter((item) => canReach(rules, item));
	return (
		reachable.find((item) => item === focused) ??
		reachable.find((item) => item.current) ??
		reachable[0]
	);
}

function canReach(
	{ disabledItems }: Pick<RovingRules, 'disabledItems'>,
	item: Pick<RovingItemState, 'disabled'>
) {
	return disabledItems === 'reach' || !item.disabled;
}
