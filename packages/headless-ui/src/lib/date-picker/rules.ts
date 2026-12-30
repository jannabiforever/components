// What happens to the value and the popover. Plain data and functions, so that RULES.md can be
// written by running them.
import type { PlainDate } from '../calendar/plain-date.js';
import type { DateRange } from '../calendar/selection.js';

/** What the popover does once there is a value. */
export type AfterPick = 'close' | 'stay';

/** What picking a day leads to. A range is named after its state once the day is added. */
export type Picked = 'day' | 'range:started' | 'range:complete';

/** `after-pick` is what the app chose with `afterPick`. RULES.md is written from this. */
export const pickRules = {
	day: { value: 'set', popover: 'after-pick' },
	'range:started': { value: 'keep', popover: 'stay' },
	'range:complete': { value: 'set', popover: 'after-pick' }
} as const satisfies Record<
	Picked,
	{ value: 'set' | 'keep'; popover: AfterPick | 'after-pick' }
>;

/** What the popover does for a pick. */
export function popoverAfter(picked: Picked, afterPick: AfterPick): AfterPick {
	const { popover } = pickRules[picked];
	return popover === 'after-pick' ? afterPick : popover;
}

/** The value of a range picker. A range with one end is only seen while someone is picking. */
export type PickedRange = DateRange<'empty' | 'complete'>;

export interface DateLimits {
	readonly min?: PlainDate | undefined;
	readonly max?: PlainDate | undefined;
	/** Days that cannot be picked. */
	readonly unavailable?: ((date: PlainDate) => boolean) | undefined;
}

/** Why a text is not a value. */
export type DateProblem = 'unreadable' | 'before-min' | 'after-max' | 'unavailable';

/** What a text field holds. Only `valid` is a value, so a day that is not allowed never gets out. */
export type DateEntry =
	| { readonly name: 'empty' }
	| { readonly name: 'valid'; readonly date: PlainDate }
	| { readonly name: 'unreadable' }
	| { readonly name: Exclude<DateProblem, 'unreadable'>; readonly date: PlainDate };

export function checkDate(date: PlainDate, { min, max, unavailable }: DateLimits): DateEntry {
	if (min !== undefined && date < min) return { name: 'before-min', date };
	if (max !== undefined && date > max) return { name: 'after-max', date };
	return { name: unavailable?.(date) ? 'unavailable' : 'valid', date };
}

export function readEntry(
	text: string,
	parse: (text: string) => PlainDate | undefined,
	limits: DateLimits
): DateEntry {
	if (text.trim() === '') return { name: 'empty' };
	const date = parse(text);
	return date ? checkDate(date, limits) : { name: 'unreadable' };
}

export const problemOf = ({ name }: DateEntry): DateProblem | undefined =>
	name === 'empty' || name === 'valid' ? undefined : name;
