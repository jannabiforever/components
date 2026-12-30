// Writes rules/list.md by running the list rules, so the page shows what the code does. If the two
// differ, this test fails. `pnpm rules` rewrites the page.
import { expect, test } from '@playwright/test';
import {
	chooseMany,
	chooseOne,
	LIST_PAGE,
	listKeys,
	moveInList,
	type ChooseAgain,
	type ListEdge,
	type ListMove
} from '../src/lib/list/rules.js';
import { findByTypeahead, TYPEAHEAD_PAUSE } from '../src/lib/list/typeahead.js';

const items = ['A', 'B', 'C', 'D'].map((label) => ({
	value: label,
	label,
	disabled: label === 'B'
}));
const moves = Object.keys({
	next: true,
	previous: true,
	first: true,
	last: true,
	pagenext: true,
	pageprevious: true
} satisfies Record<ListMove, true>) as ListMove[];
const edges = Object.keys({ stop: true, wrap: true } satisfies Record<ListEdge, true>) as ListEdge[];
const again = Object.keys({ keep: true, clear: true } satisfies Record<
	ChooseAgain,
	true
>) as ChooseAgain[];

const keysFor = (keys: Readonly<Record<string, ListMove>>, move: ListMove) =>
	Object.keys(keys).find((key) => keys[key] === move) ?? 'stays with the text';
const labelAt = (index: number) => items[index]?.label ?? 'none';

const searches: [active: string, query: string][] = [
	['none', 'a'],
	['Apple', 'a'],
	['Apricot', 'a'],
	['Apple', 'aa'],
	['Apple', 'ap'],
	['Apple', 'apr'],
	['Apple', 'x'],
	['none', 'ㅎ'],
	['none', 'ㅎㅓ'],
	['none', 'e']
];
const labels = ['Apple', 'Apricot', 'Banana', '한라봉', '허니듀', 'Éclair'];
const labelled = labels.map((label) => ({ value: label, label }));

test('rules/list.md matches the rules', () => {
	const page = [
		'<!-- Written by tests/list-rules.spec.ts. Run `pnpm rules` instead of editing. -->',
		'',
		'# List rules',
		'',
		'Shared by everything that offers options. An option is *active* when keys act on it, and *chosen* when it is part of the value.',
		'',
		'## Moving',
		'',
		'Where the active option goes in A, B, C, D, with B disabled.',
		'',
		`| Move | Key, focus on the list | Key, focus in a text field | ${edges.flatMap((edge) => ['none', 'A', 'C', 'D'].map((from) => `${edge}: ${from}`)).join(' | ')} |`,
		`| --- | --- | --- |${' --- |'.repeat(edges.length * 4)}`,
		...moves.map((move) => {
			const to = edges.flatMap((edge) =>
				[-1, 0, 2, 3].map((from) => labelAt(moveInList(items, from, move, edge)))
			);
			return `| ${[move, keysFor(listKeys.list, move), keysFor(listKeys.text, move), ...to].join(' | ')} |`;
		}),
		'',
		`\`stop\` and \`wrap\` say what happens at the ends. There is no default. A page is ${LIST_PAGE} options and never wraps.`,
		'',
		'## Typing',
		'',
		`Only with focus on the list. Letters less than ${TYPEAHEAD_PAUSE} ms apart make one search. The options are ${labels.join(', ')}.`,
		'',
		'| Active | Typed | Becomes active |',
		'| --- | --- | --- |',
		...searches.map(([active, query]) => {
			const found = findByTypeahead(labelled, labels.indexOf(active), query);
			return `| ${active} | ${query} | ${labels[found] ?? 'stays'} |`;
		}),
		'',
		'Space is a letter in the middle of a search, and chooses otherwise.',
		'',
		'## Choosing',
		'',
		'| Kind | Value | Choose | New value |',
		'| --- | --- | --- | --- |',
		...again.flatMap((rule) =>
			(['A', 'C'] as const).map(
				(value) =>
					`| one, again: \`${rule}\` | A | ${value} | ${chooseOne<string>('A', value, rule) ?? 'none'} |`
			)
		),
		...['A', 'C'].map(
			(value) => `| many | A, D | ${value} | ${chooseMany(['A', 'D'], value).join(', ')} |`
		),
		'',
		'## What the browser would do on its own',
		'',
		'| Browser | Here |',
		'| --- | --- |',
		'| Pressing an option moves focus to it, or to the page. | Focus stays on the element that handles the keys. |',
		'| Arrow keys, Home, End and Space scroll the page. | They act on the list. |',
		'| `scrollIntoView` also scrolls the page. | Only the list scrolls to the active option. |',
		'| WebKit reports a move by 0 pixels when the list scrolls under a still pointer. | The option under it does not become active. |',
		'| Enter and arrow keys reach the page while Korean or Japanese text is being composed. | They are left to the input method. |',
		''
	].join('\n');
	expect(page, 'Run `pnpm rules` to update it').toMatchSnapshot(['rules', 'list.md']);
});
