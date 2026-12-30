// Type tests. `pnpm run check` fails if a wrong use below stops being an error.
import type { MenuChoices, MenuMachine, MenuState } from './menu-rules.js';

// @ts-expect-error a closed menu has nothing highlighted
export const closedWithItem: MenuState<string> = { name: 'closed', active: 'a' };

// @ts-expect-error says nothing about Tab
export const missingChoice: MenuChoices = {
	escape: 'one-level',
	ends: 'wrap',
	disabledItems: 'skip',
	outsideClick: 'close-only',
	select: { item: 'close', checkbox: 'stay', radio: 'stay' }
};

// @ts-expect-error says nothing about radio items
export const missingKind: MenuChoices['select'] = { item: 'close', checkbox: 'stay' };

declare const machine: MenuMachine<string>;
export const cannotReopen: MenuMachine<string>['menu'] = {
	...machine.menu,
	// @ts-expect-error an open menu ignores `open`
	open: () => ({ name: 'menu', parents: [] })
};
export const cannotSkipToSub: MenuMachine<string>['closed'] = {
	...machine.closed,
	// @ts-expect-error opening highlights nothing by itself
	open: () => ({ name: 'item', parents: [], active: 'a' })
};
