// Writes rules/toast.md from the rules the code uses. `pnpm rules` rewrites the page.
import { expect, test } from '@playwright/test';
import {
	announceRules,
	closeRules,
	keyRules,
	timerRules,
	timersRun,
	type FocusMove,
	type TimerCondition
} from '../src/lib/toast/rules.js';

// Records, so a new condition or move does not compile until it is described here.
const conditions: Record<TimerCondition, string> = {
	pointerOver: 'The pointer is over any toast',
	focusInside: 'Focus is in any toast',
	pageHidden: 'The page is hidden, such as in another tab',
	dialogOpen: 'A dialog is open'
};
const moves: Record<FocusMove, string> = {
	newest: 'Focus goes to the newest toast',
	neighbour: 'Focus goes to the next older toast, or else the next newer one, or else back',
	back: 'Focus goes back to what had it before the toasts',
	none: 'Nothing: the page or the dialog gets the key'
};
const never: Record<TimerCondition, boolean> = {
	pointerOver: false,
	focusInside: false,
	pageHidden: false,
	dialogOpen: false
};

test('rules/toast.md matches the code', () => {
	const page = [
		'<!-- Written by tests/toast.rules.spec.ts. Run `pnpm rules` instead of editing. -->',
		'',
		'# Toast',
		'',
		'## Timer',
		'',
		'Each toast on screen has its own timer. A stopped timer goes on with the time it had left.',
		'',
		'| While | All timers |',
		'| --- | --- |',
		...(Object.keys(timerRules) as TimerCondition[]).map((condition) => {
			const run = timersRun({ ...never, [condition]: true });
			return `| ${conditions[condition]} | ${run ? 'run' : 'stop'} |`;
		}),
		'',
		'| Event | That toast |',
		'| --- | --- |',
		'| Its time is over | closes |',
		'| Its time is `forever`, or it is loading | has no timer |',
		'| It is updated, or its promise settles | starts its new time from the beginning |',
		'| Newer toasts take its room | leaves the screen with its timer stopped, and comes back when there is room |',
		'| It arrives while the pointer or focus is in the toasts and they are full | is announced, and waits |',
		'',
		'## Keys',
		'',
		'| Focus is | Hotkey | Escape |',
		'| --- | --- | --- |',
		...Object.entries(keyRules).map(
			([where, keys]) =>
				`| ${where} the toasts | ${moves[keys.hotkey]} | ${moves[keys.Escape]} |`
		),
		'',
		'Without a toast on screen the hotkey does nothing.',
		'',
		'## Closing the toast that has focus',
		'',
		'| Focus got there by | Then |',
		'| --- | --- |',
		...Object.entries(closeRules).map(([by, move]) => `| ${by} | ${moves[move]} |`),
		'',
		'If that element is gone, focus is on the page.',
		'',
		'## Presses',
		'',
		'A press that starts or ends on a toast is neither inside nor outside any popover or dialog, so it closes none of them.',
		'',
		'## Announcements',
		'',
		'| Kind | Live region |',
		'| --- | --- |',
		...Object.entries(announceRules).map(([kind, live]) => `| ${kind} | ${live} |`),
		''
	].join('\n');
	expect(page, 'Run `pnpm rules` to update it').toMatchSnapshot(['rules', 'toast.md']);
});
