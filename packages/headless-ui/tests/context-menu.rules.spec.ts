// Writes rules/context-menu.md from the tables that the code runs on. If the two differ, this test
// fails. `pnpm rules` rewrites the page.
import { expect, test } from '@playwright/test';
import {
	LONG_PRESS,
	LONG_PRESS_SLOP,
	openedBy,
	openingRules,
	touchRules,
	type ContextMenuCause
} from '../src/lib/context-menu/context-menu-rules.js';

const row = (cells: readonly string[]) => `| ${cells.join(' | ')} |`;
const table = (head: readonly string[], rows: readonly (readonly string[])[]) =>
	[row(head), row(head.map(() => '---')), ...rows.map(row)].join('\n');

const right = { button: 2, ctrlKey: false, clientX: 40, clientY: 30, pointerType: 'mouse' };
const causes: readonly [string, ContextMenuCause, touching?: boolean][] = [
	['Right click', right],
	['Right click where the event has no `pointerType`', { ...right, pointerType: undefined }],
	['Control and click on a Mac', { ...right, button: 0, ctrlKey: true }],
	['A pen held down', { ...right, button: 0, pointerType: 'pen' }],
	['A finger held down', { ...right, button: 0, pointerType: 'touch' }, true],
	['A finger lifted after a hold, as on Windows', { ...right, button: 0, pointerType: 'touch' }],
	['Menu key or Shift+F10, with coordinates of the element', { ...right, button: -1 }],
	['The same, with button 0', { ...right, button: 0, pointerType: '' }],
	['The same, with coordinates 0, 0', { ...right, clientX: 0, clientY: 0 }]
];

const places = { point: 'at the point', 'focused-element': 'beside the focused element' };
const starts = { none: 'nothing', first: 'the first item' };

test('rules/context-menu.md matches the code', () => {
	const opening = causes.map(([name, event, touching = false]) => {
		const by = openedBy(event, touching);
		const { at, highlight } = openingRules[by];
		return [name, by, places[at], starts[highlight]];
	});
	const touches = Object.entries(touchRules).flatMap(([state, signals]) =>
		Object.entries(signals).flatMap(([signal, next]) => (next ? [[state, signal, next]] : []))
	);

	const page = `<!-- Written by tests/context-menu.rules.spec.ts. Run \`pnpm rules\` instead of editing. -->

# Context menu

What happens inside the open menu is in [menu.md](menu.md).

## Opening

Every way in is a \`contextmenu\` event on the area. The browser's own menu is stopped there and nowhere else. A disabled area does neither, so an area around it can.

${table(['Cause', 'Counts as', 'Opens', 'Starts on'], opening)}

A right click elsewhere in the area while the menu is open closes it, and opens it at the new point.

## Touch

Android sends \`contextmenu\` for a long press and iOS does not. So the area sends one itself after ${LONG_PRESS} ms, unless the browser was first.

${table(['State', 'Signal', 'Next state'], touches)}

A signal that is not listed for a state is ignored in it.

| Signal | When |
| --- | --- |
| \`down\` | One finger touches the area |
| \`stray\` | It moves more than ${LONG_PRESS_SLOP} px, or a second finger comes down |
| \`open\` | The menu opens, whoever sent the event |
| \`up\` | The finger lifts, or the browser takes the touch over |

Lifting the finger in \`held\` neither closes the menu nor clicks what is under it.
`;
	expect(page).toMatchSnapshot(['rules', 'context-menu.md']);
});
