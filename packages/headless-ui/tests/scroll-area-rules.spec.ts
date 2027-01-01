// Writes rules/scroll-area.md by running `showsBar`. `packages/ui/tests/scroll-area.spec.ts` checks
// it in browsers. `pnpm rules` rewrites the page.
import { expect, test } from '@playwright/test';
import {
	scrollingEndsAfter,
	showsBar,
	type BarReason,
	type ScrollAreaBars
} from '../src/lib/scroll-area/rules.js';

// Records, so a new choice or reason does not compile until it is added here.
const choices = Object.keys({
	always: 0,
	auto: 0,
	hover: 0,
	scroll: 0
} satisfies Record<ScrollAreaBars, 0>) as ScrollAreaBars[];
const reasons: Record<BarReason, string> = {
	'pointer-inside': 'The pointer is anywhere in the scroll area.',
	'pointer-on-bar': 'The pointer is where the bar is.',
	scrolling: `It scrolled less than ${scrollingEndsAfter} ms ago, by any means.`,
	dragging: 'The thumb or track is held down.'
};
const names = Object.keys(reasons) as BarReason[];
const shown = (is: boolean) => (is ? 'shown' : 'hidden');

const page = [
	'<!-- Written by tests/scroll-area-rules.spec.ts. Run `pnpm rules` instead of editing. -->',
	'',
	'# Scroll area',
	'',
	'When a bar is on screen, for each `bars`. Each direction has its own bar and is looked at alone.',
	'',
	`| \`bars\` | Content fits | Content scrolls | ${names.map((name) => `… and \`${name}\``).join(' | ')} |`,
	`| --- | --- | --- |${' --- |'.repeat(names.length)}`,
	...choices.map(
		(bars) =>
			`| \`${bars}\` | ${[
				showsBar(bars, false, new Set(names)),
				showsBar(bars, true, new Set()),
				...names.map((name) => showsBar(bars, true, new Set([name])))
			]
				.map(shown)
				.join(' | ')} |`
	),
	'',
	'One reason is enough, and the bar goes when none is left.',
	'',
	'| Reason | When |',
	'| --- | --- |',
	...names.map((name) => `| \`${name}\` | ${reasons[name]} |`),
	'',
	'A bar that is always there shows no thumb while the content fits.',
	''
].join('\n');

test('scroll-area.md matches the rules', () => {
	expect(page).toMatchSnapshot(['rules', 'scroll-area.md']);
});

test('no reason hides a bar that another reason shows', () => {
	for (const bars of choices) {
		for (const one of names) {
			if (!showsBar(bars, true, new Set([one]))) continue;
			expect(showsBar(bars, true, new Set(names))).toBe(true);
		}
	}
});
