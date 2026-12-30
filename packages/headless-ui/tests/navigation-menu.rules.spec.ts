// Writes rules/navigation-menu.md from the rules in the code. `pnpm rules` rewrites the page.
import { expect, test } from '@playwright/test';
import {
	clicks,
	indexAfter,
	keys,
	moveFor,
	type NavigationMenuPanel
} from '../src/lib/navigation-menu/rules.js';

const panels: Record<NavigationMenuPanel, string> = {
	closed: 'Closed, or waiting to open',
	'opened-by-hover': 'Open, and no click did it',
	'opened-by-click': 'Open, and a click, the keyboard or the app did it'
};
const moves = {
	next: 'Goes to the next one',
	previous: 'Goes to the previous one',
	first: 'Goes to the first one',
	last: 'Goes to the last one',
	enter: 'Opens the panel if needed, and goes to its first link'
};
const keyLines = (place: keyof typeof keys) =>
	Object.keys(keys[place]).map((key) => {
		const text = (rtl: boolean) => moves[moveFor(place, key, rtl)!];
		return `| ${key} | ${text(false)} | ${text(true)} |`;
	});
const ends = (name: 'wrap' | 'stop') => {
	const to = indexAfter('next', 2, 3, name);
	return `| \`${name}\` | ${to === undefined ? 'Stays' : `Goes to number ${to + 1}`} |`;
};

test('rules/navigation-menu.md matches the code', () => {
	const page = [
		'<!-- Written by tests/navigation-menu.rules.spec.ts. Run `pnpm rules` instead of editing. -->',
		'',
		'# Navigation menu',
		'',
		'Each panel opens and closes as in [open-delay.md](open-delay.md), and all panels of a menu are one group. So moving the pointer to another trigger while a panel is open switches at once. Different from there: focus on a trigger opens nothing.',
		'',
		'## A click on a trigger',
		'',
		'| Its panel | The click |',
		'| --- | --- |',
		...Object.entries(panels).map(
			([panel, meaning]) => `| ${meaning} | ${clicks[panel as NavigationMenuPanel]}s it |`
		),
		'',
		'Enter and Space make a click. After `keep`, the panel counts as opened by a click.',
		'',
		'## Keys',
		'',
		'On a trigger, or on a link beside the triggers:',
		'',
		'| Key | Left to right | Right to left |',
		'| --- | --- | --- |',
		...keyLines('bar'),
		'',
		'On a link in a panel:',
		'',
		'| Key | Left to right | Right to left |',
		'| --- | --- | --- |',
		...keyLines('panel'),
		'',
		'What the next key does on the last of three, by `ends`:',
		'',
		'| `ends` | |',
		'| --- | --- |',
		ends('wrap'),
		ends('stop'),
		'',
		'Tab goes to every trigger and link in turn, and from a trigger into its open panel.',
		'',
		'## What closes a panel',
		'',
		'| What happens | It closes |',
		'| --- | --- |',
		'| Escape | Always |',
		'| Another panel of the menu opens | Always |',
		'| Focus leaves the trigger and the panel, other than by a click | Always |',
		'| The pointer leaves the trigger and the panel | With `opens.on: hover`, after `closeDelay`, unless visible focus is in the panel |',
		'| A click outside | With `outsideClick: close` |',
		'| A click on a link in it, without Ctrl, Command or Shift | With `linkClick: close` |',
		'',
		'Focus that was in the panel goes to its trigger.',
		''
	].join('\n');
	expect(page, 'Run `pnpm rules` to update it').toMatchSnapshot(['rules', 'navigation-menu.md']);
});
