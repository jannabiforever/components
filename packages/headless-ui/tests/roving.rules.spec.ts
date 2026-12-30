// Writes rules/roving.md by running the rules, so the page shows what the code does. If the two
// differ, this test fails. `pnpm rules` rewrites the page.
import { expect, test } from '@playwright/test';
import {
	moveTarget,
	rovingKeys,
	tabStop,
	type RovingAxis,
	type RovingMove,
	type RovingRules
} from '../src/lib/roving/rules.js';

const row = (cells: readonly string[]) => `| ${cells.join(' | ')} |`;
const table = (head: readonly string[], rows: readonly (readonly string[])[]) =>
	[row(head), row(head.map(() => '---')), ...rows.map(row)].join('\n');

const item = (name: string, state: { disabled?: true; current?: true } = {}) => ({
	name,
	disabled: false,
	current: false,
	...state
});
const a = item('A');
const b = item('B', { disabled: true });
const c = item('C', { current: true });
const d = item('D', { disabled: true });
const items = [a, b, c, d];

const moves: readonly RovingMove[] = ['next', 'previous', 'first', 'last'];
const choices: readonly Pick<RovingRules, 'ends' | 'disabledItems'>[] = [
	{ ends: 'wrap', disabledItems: 'skip' },
	{ ends: 'wrap', disabledItems: 'reach' },
	{ ends: 'stop', disabledItems: 'skip' },
	{ ends: 'stop', disabledItems: 'reach' }
];

test('rules/roving.md matches the code', () => {
	const keyRows = (Object.keys(rovingKeys) as RovingAxis[]).flatMap((axis) =>
		Object.entries(rovingKeys[axis]).map(([direction, keys]) => [
			`\`${axis}\``,
			direction,
			...moves.map((move) =>
				Object.entries(keys)
					.filter(([, does]) => does === move)
					.map(([key]) => key)
					.join(', ')
			)
		])
	);
	const targetRows = choices.flatMap((rules) =>
		[a, c].map((from) => [
			`\`${rules.ends}\``,
			`\`${rules.disabledItems}\``,
			from.name,
			...moves.map((move) => moveTarget(rules, items, from, move)?.name ?? 'stays')
		])
	);
	const stop = (among: typeof items, focused?: typeof a) =>
		tabStop({ disabledItems: 'skip' }, among, focused)?.name ?? 'none';

	const page = [
		'<!-- Written by tests/roving.rules.spec.ts. Run `pnpm rules` instead of editing. -->',
		'',
		'# Moving in a group',
		'',
		'Used by every component whose items are reached with arrow keys. The code is in `src/lib/roving`.',
		'',
		'## What each key does',
		'',
		table(['`axis`', 'Direction', ...moves], keyRows),
		'',
		'Any other key is left to the browser, and so is a key held with Shift, Ctrl, Alt or Command.',
		'',
		'## Where a move goes',
		'',
		'The items are A, B (disabled), C and D (disabled).',
		'',
		table(['`ends`', '`disabledItems`', 'From', ...moves], targetRows),
		'',
		'Hidden and natively `disabled` items cannot take focus, so they are always passed over.',
		'',
		'## Where Tab stops',
		'',
		'Tab stops at one item only. The same items as above, where C is current:',
		'',
		table(
			['Situation', 'Tab stops at'],
			[
				['Focus is on A', stop(items, a)],
				['Focus left A, `entry` is `last-focused`', stop(items, a)],
				['Focus left A, `entry` is `current`', stop(items)],
				['Nothing is current', stop([a, b, d])],
				['The first item is disabled and nothing is current', stop([b, a])]
			]
		),
		''
	].join('\n');
	expect(page, 'Run `pnpm rules` to update it').toMatchSnapshot(['rules', 'roving.md']);
});
