// Writes rules/menu.md by running the menu machine, so the page shows what the code does. If the
// two differ, this test fails. `pnpm rules` rewrites the page.
import { expect, test } from '@playwright/test';
import {
	createMenuMachine,
	focusAfterClose,
	nextMenu,
	type CloseCause,
	type MenuChoices,
	type MenuSignal,
	type MenuState
} from '../src/lib/menu/menu-rules.js';

const row = (cells: readonly string[]) => `| ${cells.join(' | ')} |`;
const table = (head: readonly string[], rows: readonly (readonly string[])[]) =>
	[row(head), row(head.map(() => '---')), ...rows.map(row)].join('\n');

const base: MenuChoices = {
	escape: 'one-level',
	ends: 'wrap',
	disabledItems: 'skip',
	tab: 'close',
	outsideClick: 'close-only',
	select: { item: 'close', checkbox: 'stay', radio: 'stay' }
};

// "File" is in the first menu and opens a submenu with "Share" in it, which opens another.
const states: readonly MenuState<string>[] = [
	{ name: 'closed' },
	{ name: 'menu', parents: [] },
	{ name: 'item', parents: [], active: 'File' },
	{ name: 'menu', parents: ['File'] },
	{ name: 'item', parents: ['File'], active: 'Share' }
];

// A record, so that a new signal does not compile until it is added here.
const signals: {
	[Type in MenuSignal<string>['type']]: readonly [string, MenuSignal<string, Type>, MenuChoices?][];
} = {
	open: [['open', { type: 'open' }]],
	highlight: [
		['highlight "Edit" in the first menu', { type: 'highlight', depth: 0, item: 'Edit' }]
	],
	unhighlight: [['unhighlight in the first menu', { type: 'unhighlight', depth: 0 }]],
	opensub: [['opensub', { type: 'opensub' }]],
	closesub: [['closesub', { type: 'closesub' }]],
	escape: [
		['escape, `one-level`', { type: 'escape' }],
		['escape, `all-levels`', { type: 'escape' }, { ...base, escape: 'all-levels' }]
	],
	select: [
		['select, then `close`', { type: 'select', then: 'close' }],
		['select, then `stay`', { type: 'select', then: 'stay' }]
	],
	close: [['close', { type: 'close', cause: 'app:close' }]]
};

const causes: Record<CloseCause, string> = {
	'user:trigger': 'The trigger was clicked while the menu was open.',
	'user:outside': 'Something outside the menu was clicked or tapped.',
	'user:tab': 'Tab was pressed. The browser then moves on from the opener.',
	'browser:focus-left': 'Focus moved out, such as when a dialog opened. It stays where it went.',
	'layers:closed':
		'The shared stack closed it: for Escape in the first menu, or along with the dialog around it.',
	'app:close': 'The app closed it.',
	'app:switch': 'The app opens another menu instead, as in a menubar. That menu takes focus.',
	'app:removed': 'The app removed the menu.'
};

const show = (state: MenuState<string>) => {
	if (state.name === 'closed') return 'closed';
	const path = ['first menu', ...state.parents.map((parent) => `${parent} submenu`)].join(' › ');
	return state.name === 'item' ? `${path}, on "${state.active}"` : `${path}, on nothing`;
};

test('rules/menu.md matches the code', () => {
	const machine = createMenuMachine<string>();
	const rows = states.flatMap((state) =>
		Object.values(signals).flatMap((all) =>
			all.flatMap(([name, signal, choices = base]) => {
				const next = nextMenu(machine, choices, state, signal);
				return next ? [[show(state), name, next === state ? 'stays' : show(next)]] : [];
			})
		)
	);

	const page = `<!-- Written by tests/menu.rules.spec.ts. Run \`pnpm rules\` instead of editing. -->

# Menu

Only one submenu can be open per level, so the open ones are always one path from the first menu.

Focus is on the highlighted item. When nothing is highlighted, it is on the item that opened the innermost submenu, or on the first menu itself.

## Transitions

"File" is an item that opens a submenu, and "Share" is one inside it.

${table(['State', 'Signal', 'Next state'], rows)}

A signal that is not listed for a state is ignored in it.

## Where focus goes when the menu closes

Escape and choosing an item give focus back to the opener. Otherwise it depends on the cause:

${table(
	['Cause', 'When', 'Focus'],
	(Object.keys(causes) as CloseCause[]).map((cause) => [
		`\`${cause}\``,
		causes[cause],
		focusAfterClose[cause] === 'opener' ? 'back to the opener' : 'stays'
	])
)}

## What the app chooses

Menus on the web differ here, so \`MenuChoices\` has no defaults.

${table(
	['Choice', 'Options'],
	[
		['`escape`', '`one-level`, `all-levels`: what one Escape closes from inside a submenu'],
		['`ends`', '`wrap`, `stop`: arrow keys past the first or last item'],
		['`disabledItems`', '`skip`, `reach`: arrow keys at a disabled item'],
		['`tab`', '`close`, `ignore`'],
		['`outsideClick`', '`close-only`, `close-and-click`: whether the click also reaches what is under it'],
		['`select`', '`close`, `stay`: after an item, a checkbox item and a radio item']
	]
)}
`;
	expect(page).toMatchSnapshot(['rules', 'menu.md']);
});
