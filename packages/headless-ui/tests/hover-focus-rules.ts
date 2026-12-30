// The hover and focus sections of RULES.md, made by running their machines.
import {
	createFocusMachine,
	nextFocus,
	type BlurCause,
	type FocusCause,
	type FocusSignal,
	type FocusSignalType,
	type FocusState,
	type FocusStateName,
	type ShowCause
} from '../src/lib/focus-machine.js';
import {
	createHoverMachine,
	nextHover,
	type EnterCause,
	type HoverSignal,
	type HoverSignalType,
	type HoverState,
	type HoverStateName,
	type LeaveCause,
	type NotAHover
} from '../src/lib/hover-machine.js';
import { focusCases } from './focus-visible.js';
import { causeTable, transitionLines, transitionsOf } from './rules-page.js';

// The machines only copy targets and events, so empty ones are enough.
const currentTarget = {} as Element;
const event = {} as PointerEvent & FocusEvent;

// These are records, so a new state, signal or cause does not compile until it is added here.
const hoverStates: { [Name in HoverStateName]: HoverState<Element, Name> } = {
	idle: { name: 'idle' },
	hovered: { name: 'hovered', input: 'mouse', currentTarget }
};

const hoverSignals: { [Type in HoverSignalType]: HoverSignal<Element, Type> } = {
	enter: { type: 'enter', cause: 'browser:pointerenter', input: 'mouse', event, currentTarget },
	leave: { type: 'leave', cause: 'browser:pointerleave', event },
	cancel: { type: 'cancel', cause: 'app:disabled-or-removed' }
};

const hoverCauses: Record<
	EnterCause | LeaveCause | HoverSignal<Element, 'cancel'>['cause'],
	string
> = {
	'browser:pointerenter': 'Starts it. A mouse or pen moved onto the element.',
	'hover:pointermove':
		'Starts it. The pointer was already there when `hover` was attached or enabled, and then moved.',
	'browser:pointerleave':
		'Ends it. The pointer left, or the element moved, was hidden or was covered. Chromium may report the last three only when the pointer next moves.',
	'hover:pointerover-elsewhere':
		'Ends it. The pointer is on something else, but the browser sent no `pointerleave`.',
	'app:disabled-or-removed': 'Ends it. The app disabled or removed the element.'
};

const notAHover: Record<NotAHover, string> = {
	'input:touch': 'Touch has no hover, in any browser.',
	'browser:mouse-after-touch':
		'iOS can repeat a tap as a mouse. A mouse is ignored for 500 ms after a touch.'
};

const focusStates: { [Name in FocusStateName]: FocusState<Element, Name> } = {
	idle: { name: 'idle' },
	focused: { name: 'focused', currentTarget },
	focusvisible: { name: 'focusvisible', currentTarget }
};

const focusSignals: { [Type in FocusSignalType]: FocusSignal<Element, Type> } = {
	focus: { type: 'focus', cause: 'browser:focus', event, currentTarget },
	show: { type: 'show', cause: 'browser:with-focus', event },
	blur: { type: 'blur', cause: 'browser:blur', event },
	cancel: { type: 'cancel', cause: 'app:removed' }
};

const focusCauses: Record<
	FocusCause | ShowCause | BlurCause | FocusSignal<Element, 'cancel'>['cause'],
	string
> = {
	'browser:focus': 'Starts it. The user or the app moved focus here.',
	'focus:already-there':
		'Starts it. The element had focus when `focus` was attached, such as from `autofocus` or before hydration.',
	'browser:with-focus': 'Shows it. The element matched `:focus-visible` as soon as it got focus.',
	'browser:later-key': 'Shows it. A key was pressed, and the browser then began to show focus.',
	'browser:blur': 'Ends it. Focus went elsewhere, or the element was disabled or hidden.',
	'browser:window-blur':
		'Ends it. The window lost focus. The element gets it back, as a new start, when the window does.',
	'app:removed': 'Ends it. The app removed the element. Firefox and WebKit send no `blur` for this.'
};

const yes = (shown: boolean) => (shown ? 'shown' : 'not shown');

export function hoverFocusRules() {
	const hover = createHoverMachine();
	const focus = createFocusMachine();
	const label = ({ type }: { type: string }) => `on${type}`;
	return [
		'## Hover',
		'',
		...transitionLines(
			transitionsOf((state, signal) => nextHover(hover, state, signal), hoverStates, hoverSignals, label)
		),
		'### What starts and ends a hover',
		'',
		...causeTable(hoverCauses),
		'',
		'### What is not a hover',
		'',
		...causeTable(notAHover),
		'',
		'## Focus',
		'',
		...transitionLines(
			transitionsOf((state, signal) => nextFocus(focus, state, signal), focusStates, focusSignals, label)
		),
		'### What starts, shows and ends focus',
		'',
		...causeTable(focusCauses),
		'',
		'### When focus is shown',
		'',
		"The browser decides, and `focus` reports its answer, so it agrees with `:focus-visible` in CSS while the window is focused. `tests/hover-focus.spec.ts` checks this table in each browser. WebKit is Playwright's, not Safari itself.",
		'',
		'| When | Chromium | Firefox | WebKit | Same |',
		'| --- | --- | --- | --- | --- |',
		...focusCases.map(({ when, shown: { chromium, firefox, webkit } }) => {
			const same = chromium === firefox && firefox === webkit;
			return `| ${when} | ${yes(chromium)} | ${yes(firefox)} | ${yes(webkit)} | ${same ? 'yes' : '**no**'} |`;
		}),
		'',
		'## Together',
		'',
		'Press, hover and focus do not read each other, so any of them can be used alone. On one element:',
		'',
		'- A mouse press keeps the hover, unless the pointer is dragged off.',
		'- A touch press focuses the element, but never hovers it.',
		'- `hover` still reports on a natively disabled button. `press` does not.',
		''
	];
}
