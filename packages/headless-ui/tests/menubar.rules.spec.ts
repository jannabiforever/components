// Writes rules/menubar.md by running the menubar machine, so the page shows what the code does. If
// the two differ, this test fails. `pnpm rules` rewrites the page.
import { expect, test } from '@playwright/test';
import {
	createMenubarMachine,
	nextMenubar,
	type MenubarChoices,
	type MenubarSignal,
	type MenubarSignalType,
	type MenubarState
} from '../src/lib/menubar/menubar-rules.js';

const row = (cells: readonly string[]) => `| ${cells.join(' | ')} |`;
const table = (head: readonly string[], rows: readonly (readonly string[])[]) =>
	[row(head), row(head.map(() => '---')), ...rows.map(row)].join('\n');

const base: MenubarChoices = {
	ends: 'wrap',
	disabledMenus: 'skip',
	hover: 'switch',
	menus: {
		escape: 'one-level',
		ends: 'wrap',
		disabledItems: 'skip',
		tab: 'close',
		outsideClick: 'close-only',
		select: { item: 'close', checkbox: 'stay', radio: 'stay' }
	}
};

const states: readonly MenubarState<string>[] = [
	{ name: 'closed' },
	{ name: 'open', menu: 'File', start: 'none' }
];

// A record, so that a new signal does not compile until it is added here.
const signals: {
	[Type in MenubarSignalType]: readonly [string, MenubarSignal<string, Type>, MenubarChoices?][];
} = {
	press: [
		['press File with a pointer', { type: 'press', menu: 'File', by: 'pointer' }],
		['press File with a key', { type: 'press', menu: 'File', by: 'keyboard' }],
		['press Edit with a pointer', { type: 'press', menu: 'Edit', by: 'pointer' }],
		['press Edit with a key', { type: 'press', menu: 'Edit', by: 'keyboard' }]
	],
	show: [
		['arrow down on Edit', { type: 'show', menu: 'Edit', start: 'first' }],
		['arrow up on Edit', { type: 'show', menu: 'Edit', start: 'last' }]
	],
	hover: [
		['hover File', { type: 'hover', menu: 'File' }],
		['hover Edit, `switch`', { type: 'hover', menu: 'Edit' }],
		['hover Edit, `stay`', { type: 'hover', menu: 'Edit' }, { ...base, hover: 'stay' }]
	],
	beside: [['arrow key out of the menu, towards Edit', { type: 'beside', menu: 'Edit' }]],
	closed: [
		['File closed by its own rules', { type: 'closed', menu: 'File' }],
		['late news that Edit closed', { type: 'closed', menu: 'Edit' }]
	]
};

const on = { first: 'on its first item', last: 'on its last item', none: 'on nothing' };
const show = (state: MenubarState<string>) =>
	state.name === 'closed' ? 'all closed' : `${state.menu} open, ${on[state.start]}`;

test('rules/menubar.md matches the code', () => {
	const machine = createMenubarMachine<string>();
	const rows = states.flatMap((state) =>
		Object.values(signals).flatMap((all) =>
			all.flatMap(([name, signal, choices = base]) => {
				const next = nextMenubar(machine, choices, state, signal);
				if (!next) return [];
				const from = state.name === 'closed' ? 'all closed' : `${state.menu} open`;
				return [[from, name, next === state ? 'stays' : show(next)]];
			})
		)
	);

	const page = `<!-- Written by tests/menubar.rules.spec.ts. Run \`pnpm rules\` instead of editing. -->

# Menubar

One menu is open at most. What happens inside it is in [menu.md](menu.md), and moving between the triggers while all are closed is in [roving.md](roving.md).

## Transitions

"File" and "Edit" are two menus of the bar.

${table(['State', 'Signal', 'Next state'], rows)}

A signal that is not listed for a state is ignored in it. So hovering opens nothing until a menu is open, and a disabled menu takes no signals at all.

When one menu replaces another, focus goes to the new trigger and then into its menu.

## What the browser and the menu decide

| What happens | Signal here |
| --- | --- |
| Click, Enter, Space or a screen reader's click on a trigger | press |
| A touch moving over a trigger | none |
| Pressing the trigger of another menu | press, not a click outside |
| Right on an item without a submenu, or left in the first menu | towards the next or previous menu |
| Escape, Tab, choosing an item, a click outside, focus leaving | closed by its own rules |

Left and right swap in a right-to-left page.

## What the app chooses

\`MenubarChoices\` has no defaults.

${table(
	['Choice', 'Options'],
	[
		['`ends`', '`wrap`, `stop`: arrow keys past the first or last menu'],
		[
			'`disabledMenus`',
			'`skip`, `reach`: arrow keys at a disabled menu while all are closed. While one is open it is always passed over'
		],
		['`hover`', '`switch`, `stay`: the pointer over another trigger while a menu is open'],
		['`menus`', 'The choices of [each menu](menu.md)']
	]
)}
`;
	expect(page).toMatchSnapshot(['rules', 'menubar.md']);
});
