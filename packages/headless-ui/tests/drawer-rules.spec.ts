// Writes src/lib/drawer/RULES.md by running the code. If the two differ, this test fails.
// `pnpm rules` rewrites the page.
import { expect, test } from '@playwright/test';
import {
	nextDrag,
	type DragActionType,
	type DragCancelCause,
	type DragSignal,
	type DragSignalType,
	type DragState,
	type DragStateName
} from '../src/lib/drawer/drag-machine.js';
import { glide, ownerOf, restFor, slop, withResistance } from '../src/lib/drawer/gesture.js';

// These are records, so a new state, signal, action or cause does not compile until it is here.
const states: { [Name in DragStateName]: DragState<Name> } = {
	idle: { name: 'idle' },
	held: { name: 'held', pointerId: 1 },
	dragging: { name: 'dragging', pointerId: 1 }
};
const signals: { [Type in DragSignalType]: DragSignal<Type> } = {
	hold: { type: 'hold', pointerId: 1 },
	take: { type: 'take' },
	yield: { type: 'yield' },
	move: { type: 'move' },
	release: { type: 'release' },
	cancel: { type: 'cancel', cause: 'browser:pointercancel' }
};
const signalMeanings: Record<DragSignalType, string> = {
	hold: 'A finger or pen goes down anywhere in the drawer, or a mouse on its handle.',
	take: 'The first movement turns out to be for the drawer.',
	yield: 'The first movement turns out to be for the content.',
	move: 'The pointer moves.',
	release: 'The pointer goes up.',
	cancel: 'The browser takes the pointer away.'
};
const actions: Record<DragActionType, string> = {
	start: 'starts to follow the pointer',
	follow: 'follows the pointer',
	settle: 'goes to a rest, see below',
	return: 'goes back to where it rested'
};
const cancelCauses: Record<DragCancelCause, string> = {
	'browser:pointercancel': 'The browser took over the pointer, such as for a system gesture.',
	'browser:lostpointercapture': 'Something else captured the pointer.'
};

const transitions = Object.values(states).flatMap((from) =>
	Object.values(signals).flatMap((signal) => {
		const step = nextDrag(from, signal);
		if (!step) return [];
		const does = step.actions.map(({ type }) => actions[type]).join(', ') || 'stays';
		return [{ from: from.name, on: signal.type, to: step.state.name, does }];
	})
);

const yesNo = [false, true] as const;
const owners = [
	['towards its edge', 10, 0],
	['away from its edge', -10, 0],
	['along its edge', 0, 10]
].flatMap(([name, outward, across]) =>
	yesNo.flatMap((atLargest) =>
		yesNo.map((contentCanScroll) => {
			const movement = { outward: Number(outward), across: Number(across) };
			const owner = ownerOf({ ...movement, atLargest, contentCanScroll });
			const [largest, scroll] = [atLargest, contentCanScroll].map((is) => (is ? 'yes' : 'no'));
			return `| ${name} | ${largest} | ${scroll} | ${owner} |`;
		})
	)
);

const rests = [
	{ at: 'full', hidden: 0 },
	{ at: '200px', hidden: 400 },
	{ at: 'closed', hidden: 600 }
] as const;
const releases = [
	[150, 0],
	[250, 0],
	[250, -1],
	[250, 1.5],
	[450, 0],
	[550, 0]
].map(([hidden = 0, velocity = 0]) => {
	const speed =
		velocity === 0 ? 'still' : `${Math.abs(velocity)} px/ms ${velocity > 0 ? 'out' : 'in'}`;
	return `| ${hidden} px | ${speed} | ${restFor(rests, hidden, velocity).at} |`;
});

function rulesPage() {
	return [
		'<!-- Written by tests/drawer-rules.spec.ts. Run `pnpm rules` instead of editing. -->',
		'',
		'# Drawer rules',
		'',
		'A drawer is a dialog, so Escape follows the `EscapeRules` of the provider.',
		'',
		'## Dragging',
		'',
		'```mermaid',
		'stateDiagram-v2',
		'    [*] --> idle',
		...transitions.map(({ from, on, to }) => `    ${from} --> ${to}: ${on}`),
		'```',
		'',
		'| State | Signal | Next state | The drawer |',
		'| --- | --- | --- | --- |',
		...transitions.map(({ from, on, to, does }) => `| ${from} | ${on} | ${to} | ${does} |`),
		'',
		'A signal that is not listed for a state is ignored in it.',
		'',
		'| Signal | When |',
		'| --- | --- |',
		...Object.entries(signalMeanings).map(([signal, when]) => `| ${signal} | ${when} |`),
		'',
		'| What cancels | When |',
		'| --- | --- |',
		...Object.entries(cancelCauses).map(([cause, when]) => `| \`${cause}\` | ${when} |`),
		'',
		'Sliders, text areas, selects, editable text and anything with `data-drawer-no-drag` never start a drag.',
		'',
		'## Scroll or drag',
		'',
		`The browser would decide this by itself. Here the first movement of ${slop.touch} px by touch, or ${slop.mouse} px by mouse or pen, decides it until the pointer goes up.`,
		'',
		'| Movement | At its largest snap point | Content can scroll that way | Goes to |',
		'| --- | --- | --- | --- |',
		...owners,
		'',
		'While text is selected, a touch towards the edge counts as if the content can scroll.',
		'',
		'## Letting go',
		'',
		`The drawer goes to the rest nearest to where it would be ${glide} ms later at the same speed. Rests are its snap points, and closed if \`swipe\` is \`close\`.`,
		'',
		'For a drawer of 600 px with the snap points `200px` and `full`:',
		'',
		'| Off the screen | Speed | Goes to |',
		'| --- | --- | --- |',
		...releases,
		'',
		`Past its last rest a drawer gives way less and less: pulling 100 px moves it ${Math.round(withResistance(100, 0, 0))} px, and never more than 48.`,
		'',
		'## Without dragging',
		'',
		'- A click on the handle goes to the next snap point, and after the last to the first. With one snap point it closes the drawer, if `swipe` is `close`.',
		'- When Tab reaches something that is off the screen, the drawer goes to the first snap point that shows it.',
		'- A click outside closes it if `outsideClick` is `close`, and only if it is the top layer.',
		''
	].join('\n');
}

test('the drawer RULES.md matches the code', () => {
	expect(rulesPage(), 'Run `pnpm rules` to update it').toMatchSnapshot([
		'src',
		'lib',
		'drawer',
		'RULES.md'
	]);
});
