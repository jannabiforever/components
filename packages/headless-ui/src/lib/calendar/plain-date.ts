declare const kind: unique symbol;

/**
 * A day with no time and no time zone, written `2026-12-30`. It is the same text that
 * `<input type="date">` and `Temporal.PlainDate` use, and `<` and `===` compare it correctly.
 */
export type PlainDate = string & { readonly [kind]: 'date' };

/** A month of a year, written `2026-12`. */
export type PlainMonth = string & { readonly [kind]: 'month' };

type Digit = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9';
type Day28 = `0${Exclude<Digit, '0'>}` | `1${Digit}` | `2${Exclude<Digit, '9'>}`;
type Day30 = Day28 | '29' | '30';
type MonthDay =
	| `${'01' | '03' | '05' | '07' | '08' | '10' | '12'}-${Day30 | '31'}`
	| `${'04' | '06' | '09' | '11'}-${Day30}`
	| `02-${Day28 | '29'}`;
type MonthNumber = MonthDay extends `${infer Month}-${string}` ? Month : never;

type IsYear<Text> = Text extends `${infer A}${infer B}${infer C}${infer D}`
	? [A | B | C | D] extends [Digit]
		? true
		: false
	: false;

/** `Text` if it is written as a real day, or else what it should look like. */
export type DateText<Text extends string> = Text extends `${infer Year}-${infer Rest}`
	? [IsYear<Year>, Rest] extends [true, MonthDay]
		? Text
		: 'a real day written as YYYY-MM-DD'
	: 'a real day written as YYYY-MM-DD';

export type MonthText<Text extends string> = Text extends `${infer Year}-${infer Rest}`
	? [IsYear<Year>, Rest] extends [true, MonthNumber]
		? Text
		: 'a real month written as YYYY-MM'
	: 'a real month written as YYYY-MM';

/**
 * A day written in code. `plainDate('2026-02-30')` does not compile. The type does not know leap
 * years, so 29 February of a wrong year throws instead. Use `parseDate` for text from outside.
 */
export function plainDate<const Text extends string>(text: Text & DateText<Text>): PlainDate {
	const date = parseDate(text);
	if (!date) throw new RangeError(`${text} is not a day`);
	return date;
}

/** A month written in code. */
export function plainMonth<const Text extends string>(text: Text & MonthText<Text>): PlainMonth {
	return monthOf(plainDateFrom(`${text}-01`));
}

/** Reads text such as the value of `<input type="date">`. */
export function parseDate(text: string): PlainDate | undefined {
	if (!/^\d{4}-\d{2}-\d{2}$/.test(text) || text < '0001') return undefined;
	const time = Date.parse(`${text}T00:00:00Z`);
	// Some engines roll 30 February over to March, so the text has to come back unchanged.
	return Number.isNaN(time) || write(new Date(time)) !== text ? undefined : (text as PlainDate);
}

/** The day it is somewhere. The zone is required, because the server and the user can differ. */
export function dateIn(timeZone: string, at: Date = new Date()): PlainDate {
	const parts = new Intl.DateTimeFormat('en-US', {
		timeZone,
		calendar: 'gregory',
		numberingSystem: 'latn',
		year: 'numeric',
		month: '2-digit',
		day: '2-digit'
	}).formatToParts(at);
	const part = (type: string) => parts.find((part) => part.type === type)?.value ?? '';
	return plainDateFrom(`${part('year').padStart(4, '0')}-${part('month')}-${part('day')}`);
}

export const monthOf = (date: PlainDate) => date.slice(0, 7) as PlainMonth;

export const firstDay = (month: PlainMonth) => plainDateFrom(`${month}-01`);

export const lastDay = (month: PlainMonth) => addDays(firstDay(addMonths(month, 1)), -1);

export function addDays(date: PlainDate, days: number): PlainDate {
	const moved = toUTC(date);
	moved.setUTCDate(moved.getUTCDate() + days);
	return plainDateFrom(write(moved));
}

export function addMonths(month: PlainMonth, months: number): PlainMonth {
	const moved = toUTC(firstDay(month));
	moved.setUTCMonth(moved.getUTCMonth() + months);
	return monthOf(plainDateFrom(write(moved)));
}

/** Keeps the day number, or takes the last day if the other month is shorter. */
export function sameDayIn(month: PlainMonth, date: PlainDate): PlainDate {
	return parseDate(`${month}${date.slice(7)}`) ?? lastDay(month);
}

/** How many months `to` is after `from`. */
export function monthsBetween(from: PlainMonth, to: PlainMonth): number {
	const count = (month: PlainMonth) => Number(month.slice(0, 4)) * 12 + Number(month.slice(5));
	return count(to) - count(from);
}

/** 0 is Sunday. */
export const dayOfWeek = (date: PlainDate) => toUTC(date).getUTCDay();

/** Midnight in UTC. Format it with `timeZone: 'UTC'`, or it can show the day before. */
export const toUTC = (date: PlainDate) => new Date(`${date}T00:00:00Z`);

export const clampDate = (date: PlainDate, min: PlainDate, max: PlainDate) =>
	date < min ? min : date > max ? max : date;

function plainDateFrom(text: string): PlainDate {
	const date = parseDate(text);
	if (!date) throw new RangeError(`${text} is outside the years 1 to 9999`);
	return date;
}

const write = (date: Date) => date.toISOString().slice(0, -14);
