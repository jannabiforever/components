// Type tests. `pnpm run check` fails if a wrong use below stops being an error.
import type { MenuChoices } from '../menu/index.js';
import type { MenubarChoices, MenubarMachine, MenubarState } from './menubar-rules.js';

declare const menus: MenuChoices;

// @ts-expect-error a closed bar has no open menu
export const closedWithMenu: MenubarState<string> = { name: 'closed', menu: 'File' };

// @ts-expect-error says nothing about hovering
export const missingChoice: MenubarChoices = { ends: 'wrap', disabledMenus: 'skip', menus };

// @ts-expect-error says nothing about what the menus do
export const missingMenus: MenubarChoices = { ends: 'wrap', disabledMenus: 'skip', hover: 'switch' };

declare const machine: MenubarMachine<string>;
export const hoverCannotOpen: MenubarMachine<string>['closed'] = {
	...machine.closed,
	// @ts-expect-error a closed bar ignores the pointer
	hover: () => ({ name: 'open', menu: 'File', start: 'none' })
};
export const hoverCannotClose: MenubarMachine<string>['open'] = {
	...machine.open,
	// @ts-expect-error hovering switches or stays, but never closes
	hover: () => ({ name: 'closed' })
};
