// Writes RULES.md by running the state machines, so the page shows what the code does. If the two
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
import { hoverFocusRules } from './hover-focus-rules.js';
import { causeTable, transitionLines, transitionsOf } from './rules-page.js';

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
		'A touch was released on the element and the browser did not click, such as after a long hold.'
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
	'app:disabled-or-removed': 'The app disabled or removed the element.'
};

const machine = createPressMachine();
const transitions = transitionsOf(
	(state, signal) => nextPress(machine, state, signal),
	states,
	signals,
	(action) =>
		action.type === 'pressend'
			? `onpressend (${action.completed ? 'completed' : 'abandoned'})`
			: `on${action.type}`
);

function rulesPage() {
	return [
		'<!-- Written by tests/rules.spec.ts. Run `pnpm rules` instead of editing. -->',
		'',
		'# Rules',
		'',
		'## Press',
		'',
		...transitionLines(transitions),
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
		...hoverFocusRules()
	].join('\n');
}

test('RULES.md matches the code', () => {
	expect(rulesPage(), 'Run `pnpm rules` to update RULES.md').toMatchSnapshot('RULES.md');
});
