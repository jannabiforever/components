// Writes rules/open-delay.md by running the rules, so the page shows what the code does. If the two
// differ, this test fails. `pnpm rules` rewrites the page.
import { expect, test } from '@playwright/test';
import {
	nextOpenDelay,
	type OpenDelaySignal,
	type OpenDelaySignalType,
	type OpenDelayState,
	type OpenDelayStateName
} from '../src/lib/open-delay/rules.js';
import { transitionLines, transitionsOf } from './rules-page.js';

// Records, so a new state or signal does not compile until it is added here.
const states: { [Name in OpenDelayStateName]: [OpenDelayState<Name>, string] } = {
	closed: [{ name: 'closed' }, 'Not on the screen.'],
	waitingtoopen: [{ name: 'waitingtoopen' }, 'Not on the screen. `openDelay` is running.'],
	open: [{ name: 'open' }, 'On the screen.'],
	waitingtoclose: [{ name: 'waitingtoclose' }, 'On the screen. `closeDelay` is running.']
};

const signals: { [Type in OpenDelaySignalType]: [OpenDelaySignal<Type>, string] } = {
	point: [{ type: 'point' }, 'A mouse or pen came onto the trigger or the popup. Never a touch.'],
	pointwarm: [
		{ type: 'pointwarm' },
		'The same on a trigger, while one in its group is open or closed less than `skipDelayFor` ago.'
	],
	now: [
		{ type: 'now' },
		'Focus that the browser shows arrived on the trigger or in the popup, or the app called `open()`.'
	],
	release: [
		{ type: 'release' },
		'The pointer or focus left, and neither is on the trigger or the popup any more.'
	],
	timeup: [{ type: 'timeup' }, 'The delay of the state is over. Leaving the state stops its delay.'],
	dismiss: [
		{ type: 'dismiss' },
		'Escape, another one in the group opened, the trigger was removed, or the app called `close()`.'
	]
};

const firsts = <T>(record: Record<string, [T, string]>): Record<string, T> =>
	Object.fromEntries(Object.entries(record).map(([name, [value]]) => [name, value]));
const meanings = (head: string, record: Record<string, [unknown, string]>) => [
	`| ${head} | Meaning |`,
	'| --- | --- |',
	...Object.entries(record).map(([name, [, meaning]]) => `| ${name} | ${meaning} |`),
	''
];

test('rules/open-delay.md matches the code', () => {
	const page = [
		'<!-- Written by tests/open-delay.rules.spec.ts. Run `pnpm rules` instead of editing. -->',
		'',
		'# Opening on hover and focus',
		'',
		'Used by every component that opens on hover. The code is in `src/lib/open-delay`.',
		'',
		...transitionLines(
			transitionsOf(
				nextOpenDelay,
				firsts<OpenDelayState>(states),
				firsts<OpenDelaySignal>(signals),
				({ type }) => type
			)
		).map((line) => line.replace('[*] --> idle', '[*] --> closed')),
		...meanings('State', states),
		...meanings('Signal', signals),
		'After `dismiss`, a pointer or focus that is still there no longer counts. It has to leave and come back.',
		'',
		'A key pressed after a mouse click can make the browser show focus that was already there. That does not open it. Neither does focus that a dialog or popover gives back as it closes.',
		'',
		'## Escape',
		'',
		'| On the screen | One Escape closes |',
		'| --- | --- |',
		'| One of these | It, and no dialog or popover around it |',
		'| Several of these | The one that opened last |',
		'| One, under a modal dialog that opened later | That dialog, and it as well |',
		'| None, but one is waiting to open | Whatever Escape would close without it |',
		''
	].join('\n');
	expect(page, 'Run `pnpm rules` to update it').toMatchSnapshot(['rules', 'open-delay.md']);
});
