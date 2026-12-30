// Writes RULES.md by running the press machine, so the page shows what the code does. If the two
// differ, this test fails. `pnpm rules` rewrites the page.
import { expect, test } from '@playwright/test';
import {
	createPressMachine,
	nextPress,
	type CancelCause,
	type ClickCause,
	type PressSignal,
	type PressSignalType,
	type PressState,
	type PressStateName
} from '../src/lib/press-machine.js';

// The machine only copies targets and events, so empty ones are enough. No browser is opened.
const currentTarget = {} as Element;
const event = { pointerId: 1, key: 'Enter' } as PointerEvent & KeyboardEvent;

// These are records, so a new state, signal or cause does not compile until it is added here.
const states: { [Name in PressStateName]: PressState<Element, Name> } = {
	idle: { name: 'idle' },
	pointerinside: { name: 'pointerinside', input: 'mouse', pointerId: 1, currentTarget },
	pointeroutside: { name: 'pointeroutside', input: 'mouse', pointerId: 1, currentTarget },
	keyheld: { name: 'keyheld', key: 'Enter', currentTarget },
	released: { name: 'released', input: 'mouse', currentTarget }
};

const signals: { [Type in PressSignalType]: PressSignal<Element, Type> } = {
	pointerdown: { type: 'pointerdown', input: 'mouse', event, currentTarget },
	pointerleave: { type: 'pointerleave', input: 'mouse', event },
	pointerenter: { type: 'pointerenter', input: 'mouse', event },
	pointerup: { type: 'pointerup', input: 'mouse', event },
	keydown: { type: 'keydown', event, currentTarget },
	keyup: { type: 'keyup', event },
	click: { type: 'click', cause: 'browser:click', event, currentTarget },
	cancel: { type: 'cancel', cause: 'browser:blur', event }
};

const clickCauses: Record<ClickCause, string> = {
	'browser:click':
		'The browser clicks after a mouse or touch release, on Enter down or Space up on a native control, or for a screen reader. An app calling `click()` looks the same.',
	'press:key': 'Enter or Space on an element that is not a native control, where the browser does not click.',
	'press:touch':
		'A touch was released on the element and the browser did not click, such as after a long hold. Not if the app prevented `touchend`.'
};

const cancelCauses: Record<CancelCause, string> = {
	'browser:pointercancel': 'The browser took over the pointer, usually to scroll.',
	'browser:contextmenu': 'A context menu opened.',
	'browser:dragstart': 'The browser started dragging the element.',
	'browser:blur': 'The window lost focus, or the element did while a key was held.',
	'browser:no-keyup':
		'Command was released on macOS, which does not report other keys released while it was down.',
	'browser:no-click':
		'No click reached the element after the release. It was never made, was stopped, or landed elsewhere.',
	'press:other-click':
		'A click arrived while a pointer was held, such as from Enter. `press` ends the hold so that the click counts.',
	'app:disabled-or-removed': 'The app disabled or removed the element.'
};

// Written by hand: update it when press.svelte.ts starts or stops overriding the browser.
const overrides = [
	'The click Firefox makes when the pointer is released after a context menu opened.',
	'The repeated clicks from holding Enter.',
	'Scrolling on Space, on an element that is not a native control.',
	'Touch capture, which would hide the finger leaving the element.'
];

const actors: Record<string, string> = { browser: 'Browser', press: '`press`', app: 'App' };

const machine = createPressMachine();
const transitions = Object.values(states).flatMap((from) =>
	Object.values(signals).flatMap((signal) => {
		const step = nextPress(machine, from, signal);
		if (!step) return [];
		const runs = step.actions.map((action) =>
			action.type === 'pressend'
				? `onpressend (${action.completed ? 'completed' : 'abandoned'})`
				: `on${action.type}`
		);
		return [{ from: from.name, on: signal.type, to: step.state.name, runs }];
	})
);

function causeTable(causes: Record<string, string>) {
	return [
		'| Who | Cause | When |',
		'| --- | --- | --- |',
		...Object.entries(causes).map(
			([cause, when]) => `| ${actors[cause.split(':')[0] ?? '']} | \`${cause}\` | ${when} |`
		)
	];
}

function rulesPage() {
	return [
		'<!-- Written by tests/rules.spec.ts. Run `pnpm rules` instead of editing. -->',
		'',
		'# Rules',
		'',
		'## Press',
		'',
		'```mermaid',
		'stateDiagram-v2',
		'    [*] --> idle',
		...transitions.map(({ from, on, to }) => `    ${from} --> ${to}: ${on}`),
		'```',
		'',
		'| State | Signal | Next state | Runs |',
		'| --- | --- | --- | --- |',
		...transitions.map(
			({ from, on, to, runs }) =>
				`| ${from} | ${on} | ${to} | ${runs.map((name) => `\`${name}\``).join(', ')} |`
		),
		'',
		'A signal that is not listed for a state is ignored in it.',
		'',
		'### Who makes the click',
		'',
		'`onpress` runs only on a click, and the browser makes most of them.',
		'',
		...causeTable(clickCauses),
		'',
		'### What cancels a press',
		'',
		...causeTable(cancelCauses),
		'',
		'### What `press` stops the browser from doing',
		'',
		...overrides.map((what) => `- ${what}`),
		''
	].join('\n');
}

test('RULES.md matches the code', () => {
	expect(rulesPage(), 'Run `pnpm rules` to update RULES.md').toMatchSnapshot('RULES.md');
});
