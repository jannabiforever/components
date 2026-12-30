// Writes src/lib/calendar/RULES.md by running the code. `pnpm rules` rewrites the page.
import { expect, test } from '@playwright/test';
import { dayKeys, dayMoves } from '../src/lib/calendar/day-moves.js';
import { plainDate } from '../src/lib/calendar/plain-date.js';
import {
	emptyRange,
	markRange,
	nextRange,
	rangeRules,
	type DateRange,
	type RangeSignal,
	type RangeStateName
} from '../src/lib/calendar/selection.js';

const from = plainDate('2026-01-31');
const start = plainDate('2026-01-10');
const end = plainDate('2026-01-12');

const ranges: { [Name in RangeStateName]: DateRange<Name> } = {
	empty: emptyRange,
	started: { name: 'started', start },
	complete: { name: 'complete', start, end }
};
const signals: Record<RangeSignal, string> = {
	pick: 'A day is picked.',
	'pick:blocked': 'A day is picked, and a disabled day lies between it and the start.'
};

const show = (range: DateRange) =>
	range.name === 'empty'
		? 'nothing'
		: range.name === 'started'
			? `${range.start} to ?`
			: `${range.start} to ${range.end}`;

const names = Object.keys(ranges) as RangeStateName[];
const signalNames = Object.keys(signals) as RangeSignal[];
const picks = [plainDate('2026-01-05'), plainDate('2026-01-20')];

function rulesPage() {
	return [
		'<!-- Written by tests/calendar-rules.spec.ts. Run `pnpm rules` instead of editing. -->',
		'',
		'# Calendar rules',
		'',
		'## Range',
		'',
		'```mermaid',
		'stateDiagram-v2',
		'    [*] --> empty',
		...names.flatMap((name) =>
			signalNames.map((signal) => `    ${name} --> ${rangeRules[name][signal]}: ${signal.replace(':', ' ')}`)
		),
		'```',
		'',
		...signalNames.map((signal) => `- \`${signal}\`: ${signals[signal]}`),
		'',
		"`pick:blocked` happens only with `acrossDisabled: 'restart'`. With `'allow'` the same pick is a `pick`.",
		'',
		`| State | Signal | Next state | From | Picking ${picks[0]} | Picking ${picks[1]} |`,
		'| --- | --- | --- | --- | --- | --- |',
		...names.flatMap((name) =>
			signalNames.map((signal) => {
				const next = picks.map((date) => show(nextRange(ranges[name], signal, date)));
				return `| ${name} | ${signal} | ${rangeRules[name][signal]} | ${show(ranges[name])} | ${next.join(' | ')} |`;
			})
		),
		'',
		'## Keyboard',
		'',
		`Examples start at ${from}, a Saturday, in weeks that start on Sunday.`,
		'',
		'| Key | Move | Goes to |',
		'| --- | --- | --- |',
		...Object.entries(dayKeys).map(([key, move]) => {
			const name = typeof move === 'string' ? move : move.ltr;
			const rtl = typeof move === 'string' ? '' : ` (${move.rtl} in right-to-left text)`;
			return `| ${key} | ${name}${rtl} | ${dayMoves[name](from, 'sunday')} |`;
		}),
		'',
		'- A move past `min` or `max` stops there. A disabled day can still be reached, but not picked.',
		'- A move out of the months shown changes them, by as little as possible.',
		'- Enter and Space pick the day, as `press` does everywhere. Keys with Ctrl, Alt or Command are left to the browser.',
		'- Tab reaches one day: the last one used, or else the first selected one, today, or the first day.',
		''
	].join('\n');
}

test('the calendar RULES.md matches the code', () => {
	expect(rulesPage(), 'Run `pnpm rules` to update it').toMatchSnapshot([
		'src',
		'lib',
		'calendar',
		'RULES.md'
	]);
});

test('every range moves to the state in the rules', () => {
	for (const name of names) {
		for (const signal of signalNames) {
			for (const date of picks) {
				const next = nextRange(ranges[name], signal, date);
				expect(next.name).toBe(rangeRules[name][signal]);
				if (next.name === 'complete') expect(next.start <= next.end).toBe(true);
			}
		}
	}
});

test('each day of a range has one mark', () => {
	const range = ranges.complete;
	expect(['09', '10', '11', '12', '13'].map((day) => markRange(range, `2026-01-${day}` as typeof start))).toEqual(
		['none', 'range-start', 'range-middle', 'range-end', 'none']
	);
	expect(markRange({ name: 'complete', start, end: start }, start)).toBe('range-only');
	expect(markRange(ranges.started, start)).toBe('range-only');
});
