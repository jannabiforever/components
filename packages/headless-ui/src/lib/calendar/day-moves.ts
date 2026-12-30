import type { Direction } from '../direction/rules.js';
import { startOfWeek, type Weekday } from './month-grid.js';
import { addDays, addMonths, monthOf, sameDayIn, type PlainDate } from './plain-date.js';

type Move = (from: PlainDate, weekStartsOn: Weekday) => PlainDate;

const byMonths =
	(months: number): Move =>
	(from) =>
		sameDayIn(addMonths(monthOf(from), months), from);

/** Every way the keyboard moves between days. */
export const dayMoves = {
	'previous day': (from) => addDays(from, -1),
	'next day': (from) => addDays(from, 1),
	'previous week': (from) => addDays(from, -7),
	'next week': (from) => addDays(from, 7),
	'start of week': startOfWeek,
	'end of week': (from, weekStartsOn) => addDays(startOfWeek(from, weekStartsOn), 6),
	'previous month': byMonths(-1),
	'next month': byMonths(1),
	'previous year': byMonths(-12),
	'next year': byMonths(12)
} as const satisfies Record<string, Move>;

export type DayMove = keyof typeof dayMoves;

/** What each key does. The keys are those of the ARIA date picker pattern. */
export const dayKeys = {
	ArrowLeft: { ltr: 'previous day', rtl: 'next day' },
	ArrowRight: { ltr: 'next day', rtl: 'previous day' },
	ArrowUp: 'previous week',
	ArrowDown: 'next week',
	Home: 'start of week',
	End: 'end of week',
	PageUp: 'previous month',
	PageDown: 'next month',
	'Shift+PageUp': 'previous year',
	'Shift+PageDown': 'next year'
} as const satisfies Record<string, DayMove | { ltr: DayMove; rtl: DayMove }>;

export type DayKey = keyof typeof dayKeys;

type KeyPress = Pick<KeyboardEvent, 'key' | 'shiftKey' | 'ctrlKey' | 'altKey' | 'metaKey'>;

/** The move for a key, or nothing if the browser should keep the key. */
export function moveForKey(event: KeyPress, direction: Direction): DayMove | undefined {
	if (event.ctrlKey || event.altKey || event.metaKey) return undefined;
	const key = event.shiftKey ? `Shift+${event.key}` : event.key;
	if (!Object.hasOwn(dayKeys, key)) return undefined;
	const move = dayKeys[key as DayKey];
	return typeof move === 'string' ? move : move[direction];
}
