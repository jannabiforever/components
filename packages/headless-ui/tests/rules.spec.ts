// Writes RULES.md by running the press machine, so the page shows what the code does. If the two
// differ, this test fails. `pnpm rules` rewrites the page.
import { expect, test } from '@playwright/test';
import {
	browserEscapeRules,
	nextScene,
	type EscapeRules,
	type LayerKind,
	type Scene,
	type SceneSignal
} from '../src/lib/layer-model.js';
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
import { browserGaps, scenesUpTo, showScene } from './layer-harness.js';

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

/** Rules with both answers, so that one Escape goes through several layers and then stops. */
const mixed: EscapeRules = {
	dialog: { dialog: 'stop', popover: 'stop' },
	popover: { dialog: 'stop', popover: 'continue' }
};

const sceneRules: Record<SceneSignal, string> = {
	'open:dialog':
		'A dialog goes on top of the focused layer and takes focus. Popovers that were over that layer close.',
	'open:popover':
		'A popover goes on top of the focused layer. Focus stays. Popovers that were over that layer close.',
	close: 'The top layer closes. If it had focus, focus goes to the layer below.',
	escape: 'The same as `close`. The table below says whether the next layer closes too.',
	outside: 'Popovers close, down to the first dialog. The dialog stays.',
	'focus:up': 'Focus moves to the next layer up.',
	'focus:down': 'Focus moves to the next layer down, but never out of a dialog.'
};

/** What a signal does to one scene. */
function sceneExample(signal: SceneSignal) {
	const from: Scene = { under: ['dialog'], focus: 'popover', over: ['popover'] };
	return { from: showScene(from), to: showScene(nextScene(browserEscapeRules, from, signal)) };
}

function layerRules() {
	const kinds = Object.keys(browserEscapeRules) as LayerKind[];
	return [
		'## Layers',
		'',
		'A model of stacked dialogs and popovers. `Dialog` asks it which layers Escape closes. `tests/layer-model.spec.ts` checks it against browsers.',
		'',
		'`*` marks the focused layer. Anything a rule does not mention stays as it is.',
		'',
		'| Signal | Rule | From | To |',
		'| --- | --- | --- | --- |',
		...(Object.keys(sceneRules) as SceneSignal[]).map((signal) => {
			const example = sceneExample(signal);
			return `| ${signal} | ${sceneRules[signal]} | ${example.from} | ${example.to} |`;
		}),
		'',
		'After Escape closes a layer (columns), the layer below it (rows):',
		'',
		`| | ${kinds.join(' | ')} |`,
		`| --- |${' --- |'.repeat(kinds.length)}`,
		...kinds.map(
			(below) =>
				`| ${below} | ${kinds.map((above) => browserEscapeRules[below][above]).join(' | ')} |`
		),
		'',
		'These are what browsers do. An app can choose `continue` for any pair, to close the lower layer too.',
		'',
		'### Where browsers differ from the model',
		'',
		...browserGaps.map((gap) => `- ${gap}`),
		''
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
		'',
		...layerRules()
	].join('\n');
}

test('RULES.md matches the code', () => {
	expect(rulesPage(), 'Run `pnpm rules` to update RULES.md').toMatchSnapshot('RULES.md');
});

test('the types and the code give the same scenes', () => {
	const type = ({ under, focus, over }: Scene) =>
		`At<readonly ${JSON.stringify(under)}, '${focus}', readonly ${JSON.stringify(over)}>`.replaceAll(
			'"',
			"'"
		);
	const lines = scenesUpTo(3).flatMap((scene) => [
		`// ${showScene(scene)}`,
		...(Object.keys(sceneRules) as SceneSignal[]).map(
			(signal) =>
				`expectSame<After<${type(scene)}, '${signal}'>, ${type(nextScene(browserEscapeRules, scene, signal))}>();`
		),
		`expectSame<After<${type(scene)}, 'escape', Mixed>, ${type(nextScene(mixed, scene, 'escape'))}>();`
	]);
	const file = [
		'// Written by tests/rules.spec.ts from what `nextScene` returns. Run `pnpm rules` instead of editing.',
		'// `pnpm run check` then fails if the type `After` says anything else.',
		"import type { After, At } from './layer-model.js';",
		'',
		'type Equal<A, B> =',
		'\t(<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;',
		'const expectSame = <A, B>(..._: Equal<A, B> extends true ? [] : [B, A]): void => {};',
		`type Mixed = ${JSON.stringify(mixed).replaceAll('"', "'")};`,
		'',
		...lines,
		''
	].join('\n');
	expect(file, 'Run `pnpm rules` to update it').toMatchSnapshot([
		'src',
		'lib',
		'layer-model-cases.test-d.ts'
	]);
});
