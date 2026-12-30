/**
 * The rules of a menu with submenus. `MenuRules` is the single source: `MenuMachine` is derived
 * from it, so an implementation that breaks a rule does not compile. `rules/menu.md` shows every
 * step, written by running this file.
 *
 * Submenus nest to any depth, but only one can be open per level. So the open ones are a single
 * path, and a menu that is open beside that path cannot be written.
 */
import type { RovingRules } from '../roving/index.js';

type MenuStates<Item> = {
	closed: { readonly name: 'closed' };
	/**
	 * Nothing is highlighted in the innermost open menu. Focus is on the item that opened it, or on
	 * the menu itself when that is the first one.
	 */
	menu: { readonly name: 'menu'; readonly parents: readonly Item[] };
	/** An item of the innermost open menu is highlighted and has focus. */
	item: { readonly name: 'item'; readonly parents: readonly Item[]; readonly active: Item };
};

/** `parents` are the items whose submenus are open, outermost first. */
export type MenuState<Item, Name extends MenuStateName = MenuStateName> = MenuStates<Item>[Name];
export type MenuStateName = keyof MenuStates<unknown>;

type MenuSignals<Item> = {
	open: { readonly type: 'open' };
	/** `depth` is 0 for an item of the first menu, 1 for one in its submenu, and so on. */
	highlight: { readonly type: 'highlight'; readonly depth: number; readonly item: Item };
	/** The pointer left the item, or went back to the item that opened a submenu. */
	unhighlight: { readonly type: 'unhighlight'; readonly depth: number };
	opensub: { readonly type: 'opensub' };
	closesub: { readonly type: 'closesub' };
	escape: { readonly type: 'escape' };
	select: { readonly type: 'select'; readonly then: AfterSelect };
	close: { readonly type: 'close'; readonly cause: CloseCause };
};

export type MenuSignal<Item, Type extends MenuSignalType = MenuSignalType> =
	MenuSignals<Item>[Type];
export type MenuSignalType = keyof MenuSignals<unknown>;

export type AfterSelect = 'close' | 'stay';

/** What closed the whole menu, besides Escape and choosing an item. The part before the colon did it. */
export type CloseCause =
	| 'user:trigger'
	| 'user:outside'
	| 'user:tab'
	| 'browser:focus-left'
	| 'layers:closed'
	| 'app:close'
	| 'app:switch'
	| 'app:removed';

/** Where focus goes when the whole menu closes. */
export const focusAfterClose = {
	'user:trigger': 'opener',
	'user:outside': 'opener',
	/** The browser then moves on from the opener, because Tab is not prevented. */
	'user:tab': 'opener',
	/** Focus already is where it should be. */
	'browser:focus-left': 'leave',
	/** The stack of dialogs and popovers closed it, such as for Escape or along with its dialog. */
	'layers:closed': 'opener',
	'app:close': 'opener',
	/** Another menu opens instead, as in a menubar, and takes focus. */
	'app:switch': 'leave',
	'app:removed': 'opener'
} as const satisfies Record<CloseCause, 'opener' | 'leave'>;

/**
 * Everything that can close the whole menu. Under a `Dialog.Provider`, Escape in the first menu
 * goes through the shared stack, so it is `layers:closed` there.
 */
export type ClosedBy = CloseCause | 'user:escape' | 'user:select';

/**
 * What menus on the web disagree about. There are no defaults, so the choice is visible where the
 * menu is made.
 */
export type MenuChoices = {
	/**
	 * Escape inside a submenu closes only that submenu, or everything. Whether it goes on to close
	 * the dialog around the menu is up to the `escape` rules of the `Dialog.Provider`.
	 */
	readonly escape: 'one-level' | 'all-levels';
	/** Arrow keys at the first and last item go around, or stop. */
	readonly ends: RovingRules['ends'];
	/** Arrow keys pass over disabled items, or reach them so that people learn they exist. */
	readonly disabledItems: RovingRules['disabledItems'];
	/** Tab closes the menu and moves on, or does nothing. */
	readonly tab: 'close' | 'ignore';
	/** A click outside only closes the menu, or also reaches what was clicked. */
	readonly outsideClick: 'close-only' | 'close-and-click';
	/** Whether the menu stays open after each kind of item. One item can override it. */
	readonly select: { readonly [Kind in SelectableKind]: AfterSelect };
};

export type SelectableKind = 'item' | 'checkbox' | 'radio';

/** Every transition. A signal that is not listed for a state is ignored in it. */
export type MenuRules = {
	closed: { open: 'menu' };
	menu: {
		highlight: 'item';
		unhighlight: 'menu';
		/** The first menu has no submenu to close, so it stays as it is. */
		closesub: 'item' | 'menu';
		escape: 'item' | 'closed';
		close: 'closed';
	};
	item: {
		highlight: 'item';
		unhighlight: 'menu';
		opensub: 'menu';
		closesub: 'item';
		escape: 'item' | 'closed';
		select: 'item' | 'closed';
		close: 'closed';
	};
};

/**
 * One entry for every state and signal. A listed transition returns a state that `MenuRules` allows.
 * An ignored one is `null`, so it can do nothing.
 */
export type MenuMachine<Item> = {
	readonly [Name in MenuStateName]: {
		readonly [Type in MenuSignalType]: Type extends keyof MenuRules[Name]
			? MenuRules[Name][Type] extends infer To extends MenuStateName
				? (
						state: MenuState<Item, Name>,
						signal: MenuSignal<Item, Type>,
						choices: MenuChoices
					) => MenuState<Item, To>
				: never
			: null;
	};
};

const CLOSED = { name: 'closed' } as const;

/** Back to the item that opened the innermost submenu, or `undefined` in the first menu. */
function toParent<Item>(parents: readonly Item[]): MenuState<Item, 'item'> | undefined {
	return parents.length === 0
		? undefined
		: { name: 'item', parents: parents.slice(0, -1), active: parents[parents.length - 1] as Item };
}

export function createMenuMachine<Item>(): MenuMachine<Item> {
	type Open = MenuState<Item, 'menu' | 'item'>;
	const highlight = (
		{ parents }: Open,
		{ depth, item }: MenuSignal<Item, 'highlight'>
	): MenuState<Item, 'item'> => ({
		name: 'item',
		parents: parents.slice(0, depth),
		active: item
	});
	const unhighlight = (
		{ parents }: Open,
		{ depth }: MenuSignal<Item, 'unhighlight'>
	): MenuState<Item, 'menu'> => ({ name: 'menu', parents: parents.slice(0, depth) });
	const escape = (
		{ parents }: Open,
		_: MenuSignal<Item, 'escape'>,
		choices: MenuChoices
	): MenuState<Item, 'item' | 'closed'> =>
		(choices.escape === 'one-level' && toParent(parents)) || CLOSED;
	const close = () => CLOSED;

	return {
		closed: {
			open: () => ({ name: 'menu', parents: [] }),
			highlight: null,
			unhighlight: null,
			opensub: null,
			closesub: null,
			escape: null,
			select: null,
			close: null
		},
		menu: {
			open: null,
			highlight,
			unhighlight,
			opensub: null,
			closesub: (state) => toParent(state.parents) ?? state,
			escape,
			select: null,
			close
		},
		item: {
			open: null,
			highlight,
			unhighlight,
			opensub: ({ parents, active }) => ({ name: 'menu', parents: [...parents, active] }),
			closesub: (state) => toParent(state.parents) ?? state,
			escape,
			select: (state, { then }) => (then === 'stay' ? state : CLOSED),
			close
		}
	};
}

/** The state after a signal, or `undefined` if the state ignores it. */
export function nextMenu<Item>(
	machine: MenuMachine<Item>,
	choices: MenuChoices,
	state: MenuState<Item>,
	signal: MenuSignal<Item>
): MenuState<Item> | undefined {
	// TypeScript cannot follow that `state` and `signal` match the entry they were just used to look
	// up. This is the only cast.
	const transition = machine[state.name][signal.type] as
		| ((s: MenuState<Item>, signal: MenuSignal<Item>, choices: MenuChoices) => MenuState<Item>)
		| null;
	return transition?.(state, signal, choices);
}
