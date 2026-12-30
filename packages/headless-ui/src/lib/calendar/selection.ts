import { addDays, type PlainDate } from './plain-date.js';

/** How a day looks in a selection. A one-day range is `'range-only'`. */
export type DayMark =
	| 'none'
	| 'selected'
	| 'range-start'
	| 'range-middle'
	| 'range-end'
	| 'range-only';

/** The days between two picks. `started` has one end only, so an end without a start cannot exist. */
export type RangeState = {
	empty: { readonly name: 'empty' };
	started: { readonly name: 'started'; readonly start: PlainDate };
	/** `start` is never after `end`, whichever was picked first. */
	complete: { readonly name: 'complete'; readonly start: PlainDate; readonly end: PlainDate };
};
export type RangeStateName = keyof RangeState;
export type DateRange<Name extends RangeStateName = RangeStateName> = RangeState[Name];

/** `pick:blocked` is a pick with a disabled day between it and the start. */
export type RangeSignal = 'pick' | 'pick:blocked';

/** The state after each pick. RULES.md is written from this. */
export const rangeRules = {
	empty: { pick: 'started', 'pick:blocked': 'started' },
	started: { pick: 'complete', 'pick:blocked': 'started' },
	complete: { pick: 'started', 'pick:blocked': 'started' }
} as const satisfies Record<RangeStateName, Record<RangeSignal, RangeStateName>>;
export type RangeRules = typeof rangeRules;

export const emptyRange: DateRange<'empty'> = { name: 'empty' };

export function nextRange<Name extends RangeStateName, Signal extends RangeSignal>(
	range: DateRange<Name>,
	signal: Signal,
	date: PlainDate
): DateRange<RangeRules[Name][Signal]>;
export function nextRange(range: DateRange, signal: RangeSignal, date: PlainDate): DateRange {
	if (range.name === 'started' && rangeRules[range.name][signal] === 'complete') {
		const [start, end] = date < range.start ? [date, range.start] : [range.start, date];
		return { name: 'complete', start, end };
	}
	return { name: 'started', start: date };
}

export type RangePickOptions = {
	disabled?: ((date: PlainDate) => boolean) | undefined;
	/**
	 * Whether a range may have disabled days inside it. `'restart'` starts again from the new day,
	 * as for booked nights. `'allow'` fits days off inside a holiday.
	 */
	acrossDisabled: 'restart' | 'allow';
};

export function pickRange(
	range: DateRange,
	date: PlainDate,
	{ disabled, acrossDisabled }: RangePickOptions
): DateRange {
	const blocked =
		range.name === 'started' &&
		acrossDisabled === 'restart' &&
		disabled !== undefined &&
		someDay(range.start, date, disabled);
	return nextRange(range, blocked ? 'pick:blocked' : 'pick', date);
}

export function markRange(range: DateRange, date: PlainDate): DayMark {
	if (range.name === 'empty') return 'none';
	const end = range.name === 'complete' ? range.end : range.start;
	if (date < range.start || date > end) return 'none';
	if (range.start === end) return 'range-only';
	if (date === range.start) return 'range-start';
	return date === end ? 'range-end' : 'range-middle';
}

/** What picking the selected day again does. */
export type Repick = 'keep' | 'clear';

export function pickSingle(
	value: PlainDate | undefined,
	date: PlainDate,
	repick: Repick
): PlainDate | undefined {
	return value === date && repick === 'clear' ? undefined : date;
}

/** Adds the day, or takes it out. The days stay in order. */
export function pickMultiple(value: readonly PlainDate[], date: PlainDate): PlainDate[] {
	return value.includes(date) ? value.filter((other) => other !== date) : [...value, date].sort();
}

function someDay(a: PlainDate, b: PlainDate, test: (date: PlainDate) => boolean): boolean {
	const last = a < b ? b : a;
	for (let day = a < b ? a : b; day <= last; day = addDays(day, 1)) if (test(day)) return true;
	return false;
}
