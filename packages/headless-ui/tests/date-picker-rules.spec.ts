// Writes src/lib/date-picker/RULES.md by running the code. `pnpm rules` rewrites the page.
import { expect, test } from '@playwright/test';
import { plainDate } from '../src/lib/calendar/plain-date.js';
import { dateText } from '../src/lib/date-picker/date-text.js';
import {
	pickRules,
	popoverAfter,
	problemOf,
	readEntry,
	type AfterPick,
	type DateEntry,
	type Picked
} from '../src/lib/date-picker/rules.js';

const picked: Record<Picked, string> = {
	day: 'a day, in a picker for one day',
	'range:started': 'the first day of a range',
	'range:complete': 'the second day of a range'
};

const popover: Record<AfterPick, string> = { close: 'closes', stay: 'stays open' };

const limits = {
	min: plainDate('2026-12-01'),
	max: plainDate('2027-12-31'),
	unavailable: (date: string) => date === '2026-12-25'
};
const texts = [
	'',
	'2026-12-30',
	'20261230',
	'December 30, 2026',
	'30 dec 2026',
	'12/30/2026',
	'12/30/26',
	'December 30',
	'2026-02-30',
	'tomorrow',
	'2026-11-30',
	'2028-01-01',
	'2026-12-25'
];

const code = (text: string) => (text ? `\`${text}\`` : 'nothing');
const valueOf = (entry: DateEntry) => (entry.name === 'valid' ? entry.date : '-');

function rulesPage() {
	const american = dateText('en-US');
	const british = dateText('en-GB');
	return [
		'<!-- Written by tests/date-picker-rules.spec.ts. Run `pnpm rules` instead of editing. -->',
		'',
		'# Date picker rules',
		'',
		'## Picking',
		'',
		"| Picked | Value | Popover with `afterPick: 'close'` | Popover with `afterPick: 'stay'` |",
		'| --- | --- | --- | --- |',
		...(Object.keys(picked) as Picked[]).map((what) => {
			const value = pickRules[what].value === 'set' ? 'changes' : 'keeps the old one';
			const [close, stay] = (['close', 'stay'] as const).map(
				(choice) => popover[popoverAfter(what, choice)]
			);
			return `| ${picked[what]} | ${value} | ${close} | ${stay} |`;
		}),
		'',
		'- Closing the popover after the first day of a range forgets that day.',
		'- A click outside closes the popover. Escape follows the `escape` rules of `Dialog.Provider`.',
		'- On opening, focus goes to the selected day, or else today, or the first day. On closing it goes back.',
		'- Resetting the form puts the first value back.',
		'',
		'## Typing',
		'',
		`Examples in \`en-US\`, with \`min\` ${limits.min}, \`max\` ${limits.max} and 2026-12-25 unavailable.`,
		'',
		'| Text | Entry | Value |',
		'| --- | --- | --- |',
		...texts.map((text) => {
			const entry = readEntry(text, american.parse, limits);
			return `| ${code(text)} | ${entry.name} | ${valueOf(entry)} |`;
		}),
		'',
		`- Numbers follow the locale: \`2/1/2026\` is ${american.parse('2/1/2026')} in \`en-US\` and ${british.parse('2/1/2026')} in \`en-GB\`. A year in front always means year, month, day.`,
		'- A year needs four digits, because `26` could be 1926.',
		'- The value changes with every key. A wrong text has no value, and is only marked after leaving the field.',
		'- Leaving the field writes a valid day out in full. A wrong text stays, so that it can be corrected.',
		'- The browser does not submit a form with a wrong text in it, and shows its message.',
		'- Arrow down in the field opens the calendar.',
		''
	].join('\n');
}

test('the date picker RULES.md matches the code', () => {
	expect(rulesPage(), 'Run `pnpm rules` to update it').toMatchSnapshot([
		'src',
		'lib',
		'date-picker',
		'RULES.md'
	]);
});

test('only a valid entry has no problem and a value', () => {
	for (const text of texts) {
		const entry = readEntry(text, dateText('en-US').parse, limits);
		expect(problemOf(entry) === undefined).toBe(entry.name === 'valid' || entry.name === 'empty');
	}
});
