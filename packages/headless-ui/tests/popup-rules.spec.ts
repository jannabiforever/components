// Writes rules/tooltip.md and rules/hover-card.md from the rules that run. `tooltip.spec.ts` and
// `hover-card.spec.ts` check them in browsers. `pnpm rules` rewrites the pages.
import { expect, test } from '@playwright/test';
import {
	closeDelayRules,
	hoverCardRules,
	type CardSelection,
	type HoverCardEvent
} from '../src/lib/hover-card/rules.js';
import type { PopupEffect } from '../src/lib/open-delay/popup-rules.js';
import { tooltipRules, type TooltipEvent } from '../src/lib/tooltip/rules.js';

// Records, so a new event or effect does not compile until it is added here.
const effects: Record<PopupEffect, string> = {
	open: 'opens, or stays open',
	close: 'closes at once',
	nothing: 'nothing changes'
};
const tooltip: Record<TooltipEvent, string> = {
	'trigger:pointerdown': 'A mouse, pen or finger goes down on the trigger.',
	'trigger:click':
		'The trigger is clicked, also with Enter, Space or a screen reader, which make no pointerdown.'
};
const hoverCard: Record<HoverCardEvent, string> = {
	'trigger:pointerdown': 'A mouse, pen or finger goes down on the trigger.',
	'trigger:click': 'The trigger is clicked, also with the keyboard or a screen reader.',
	'selection:made': 'Text that starts in the card is selected.',
	'selection:cleared-in-use':
		'That text is no longer selected, and the pointer or visible focus is on the card or its trigger.',
	'selection:cleared-unused': 'That text is no longer selected, and neither is there.',
	'focus:returned': 'The card closed with focus in it, and focus went back to the trigger.'
};
const selections: Record<CardSelection, string> = {
	'no-selection': 'No text in the card is selected',
	'text-selected': 'Text in the card is selected'
};
const delays: Record<(typeof closeDelayRules)[CardSelection], string> = {
	closeDelay: 'after `closeDelay`',
	never: 'never by itself'
};

const eventRows = <Event extends string>(
	rules: Readonly<Record<Event, PopupEffect>>,
	notes: Record<Event, string>
) => [
	'| Event | When | Result |',
	'| --- | --- | --- |',
	...(Object.keys(notes) as Event[]).map(
		(event) => `| \`${event}\` | ${notes[event]} | ${effects[rules[event]]} |`
	)
];

const header = '<!-- Written by tests/popup-rules.spec.ts. Run `pnpm rules` instead of editing. -->';

test('tooltip.md matches the rules', () => {
	const page = [
		header,
		'',
		'# Tooltip',
		'',
		'It opens and closes as in [open-delay.md](open-delay.md). Besides that:',
		'',
		...eventRows(tooltipRules, tooltip),
		'',
		'After closing this way, a pointer or focus that is still there does not open it again. It has to leave and come back.',
		''
	].join('\n');
	expect(page).toMatchSnapshot(['rules', 'tooltip.md']);
});

test('hover-card.md matches the rules', () => {
	const page = [
		header,
		'',
		'# Hover card',
		'',
		'It opens and closes as in [open-delay.md](open-delay.md), and cards are never in a group. Besides that:',
		'',
		...eventRows(hoverCardRules, hoverCard),
		'',
		'After the pointer and focus have left:',
		'',
		'| | It closes |',
		'| --- | --- |',
		...(Object.keys(selections) as CardSelection[]).map(
			(selection) => `| ${selections[selection]} | ${delays[closeDelayRules[selection]]} |`
		),
		'',
		'Escape and a click on the trigger close it also while text is selected.',
		''
	].join('\n');
	expect(page).toMatchSnapshot(['rules', 'hover-card.md']);
});
