/**
 * The rules of a menubar: which of its menus is open. What happens inside the open one is up to
 * `menu/menu-rules.ts`. `MenubarRules` is the single source: `MenubarMachine` is derived from it,
 * so an implementation that breaks a rule does not compile. `rules/menubar.md` shows every step,
 * written by running this file.
 *
 * The state holds one menu at most, so two open menus cannot be written.
 */
import type { MenuChoices } from '../menu/index.js';
import type { RovingRules } from '../roving/index.js';

/** Where a menu starts. A pointer starts on nothing, so that nothing looks chosen already. */
export type MenuStart = 'first' | 'last' | 'none';

type MenubarStates<Menu> = {
	closed: { readonly name: 'closed' };
	open: { readonly name: 'open'; readonly menu: Menu; readonly start: MenuStart };
};

export type MenubarStateName = keyof MenubarStates<unknown>;
export type MenubarState<
	Menu,
	Name extends MenubarStateName = MenubarStateName
> = MenubarStates<Menu>[Name];

type MenubarSignals<Menu> = {
	/** A trigger was clicked, or pressed with Enter or Space. */
	press: { readonly type: 'press'; readonly menu: Menu; readonly by: 'pointer' | 'keyboard' };
	/** The up or down arrow key on a trigger, or the app opening a menu. */
	show: { readonly type: 'show'; readonly menu: Menu; readonly start: MenuStart };
	/** A mouse or pen came over a trigger. A touch never sends this. */
	hover: { readonly type: 'hover'; readonly menu: Menu };
	/** An arrow key pointed out of the open menu, to the menu beside it. */
	beside: { readonly type: 'beside'; readonly menu: Menu };
	/** The menu closed by its own rules, such as for Escape or a chosen item. */
	closed: { readonly type: 'closed'; readonly menu: Menu };
};

export type MenubarSignalType = keyof MenubarSignals<unknown>;
export type MenubarSignal<
	Menu,
	Type extends MenubarSignalType = MenubarSignalType
> = MenubarSignals<Menu>[Type];

/** What menubars disagree about. There are no defaults, so the choice is visible where one is made. */
export type MenubarChoices = {
	/** Arrow keys past the last or first menu go around, or stop. */
	readonly ends: RovingRules['ends'];
	/**
	 * While all menus are closed, arrow keys pass over the trigger of a disabled menu, or reach it so
	 * that people learn it exists. While one is open, they always pass over it.
	 */
	readonly disabledMenus: RovingRules['disabledItems'];
	/** While a menu is open, moving the pointer over another trigger opens that one, or does nothing. */
	readonly hover: 'switch' | 'stay';
	/** What each menu in the bar does. */
	readonly menus: MenuChoices;
};

/** Every transition. A signal that is not listed for a state is ignored in it. */
export type MenubarRules = {
	closed: { press: 'open'; show: 'open' };
	open: {
		press: 'open' | 'closed';
		show: 'open';
		hover: 'open';
		beside: 'open';
		closed: 'open' | 'closed';
	};
};

/**
 * One entry for every state and signal. A listed transition returns a state that `MenubarRules`
 * allows. An ignored one is `null`, so it can do nothing.
 */
export type MenubarMachine<Menu> = {
	readonly [Name in MenubarStateName]: {
		readonly [Type in MenubarSignalType]: Type extends keyof MenubarRules[Name]
			? MenubarRules[Name][Type] extends infer To extends MenubarStateName
				? (
						state: MenubarState<Menu, Name>,
						signal: MenubarSignal<Menu, Type>,
						choices: MenubarChoices
					) => MenubarState<Menu, To>
				: never
			: null;
	};
};

export function createMenubarMachine<Menu>(): MenubarMachine<Menu> {
	const open = (menu: Menu, start: MenuStart): MenubarState<Menu, 'open'> => ({
		name: 'open',
		menu,
		start
	});
	const pressed = ({ menu, by }: MenubarSignal<Menu, 'press'>) =>
		open(menu, by === 'keyboard' ? 'first' : 'none');

	return {
		closed: {
			press: (_, signal) => pressed(signal),
			show: (_, { menu, start }) => open(menu, start),
			hover: null,
			beside: null,
			closed: null
		},
		open: {
			press: (state, signal) =>
				signal.menu === state.menu ? { name: 'closed' } : pressed(signal),
			show: (_, { menu, start }) => open(menu, start),
			hover: (state, { menu }, { hover }) =>
				hover === 'stay' || menu === state.menu ? state : open(menu, 'none'),
			beside: (_, { menu }) => open(menu, 'first'),
			// Late news about a menu that was open before this one changes nothing.
			closed: (state, { menu }) => (menu === state.menu ? { name: 'closed' } : state)
		}
	};
}

/** The state after a signal, or `undefined` if the state ignores it. */
export function nextMenubar<Menu>(
	machine: MenubarMachine<Menu>,
	choices: MenubarChoices,
	state: MenubarState<Menu>,
	signal: MenubarSignal<Menu>
): MenubarState<Menu> | undefined {
	// TypeScript cannot follow that `state` and `signal` match the entry they were just used to look
	// up. This is the only cast.
	const transition = machine[state.name][signal.type] as
		| ((
				state: MenubarState<Menu>,
				signal: MenubarSignal<Menu>,
				choices: MenubarChoices
		  ) => MenubarState<Menu>)
		| null;
	return transition?.(state, signal, choices);
}
