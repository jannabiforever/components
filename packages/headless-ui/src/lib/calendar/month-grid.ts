import {
	addDays,
	dayOfWeek,
	firstDay,
	lastDay,
	monthOf,
	type PlainDate,
	type PlainMonth
} from './plain-date.js';

/** In the order of `Date.prototype.getDay()`. */
export const weekdays = [
	'sunday',
	'monday',
	'tuesday',
	'wednesday',
	'thursday',
	'friday',
	'saturday'
] as const;
export type Weekday = (typeof weekdays)[number];

export type Seven<T> = readonly [T, T, T, T, T, T, T];

export type GridDay = {
	readonly date: PlainDate;
	/** The day belongs to the month before or after, and only fills the week. */
	readonly outside: boolean;
};

export type GridWeek = {
	/** The ISO 8601 number: week 1 has the year's first Thursday. */
	readonly number: number;
	readonly days: Seven<GridDay>;
};

export type MonthGridOptions = {
	weekStartsOn?: Weekday | undefined;
	/** `'six'` keeps the height the same in every month. The default is `'needed'`. */
	weeks?: 'needed' | 'six' | undefined;
};

export function startOfWeek(date: PlainDate, weekStartsOn: Weekday = 'sunday'): PlainDate {
	return addDays(date, -((dayOfWeek(date) - weekdays.indexOf(weekStartsOn) + 7) % 7));
}

const seven = <T>(make: (index: number) => T): Seven<T> => [
	make(0),
	make(1),
	make(2),
	make(3),
	make(4),
	make(5),
	make(6)
];

/** A month as whole weeks. */
export function monthGrid(
	month: PlainMonth,
	{ weekStartsOn = 'sunday', weeks = 'needed' }: MonthGridOptions = {}
): readonly GridWeek[] {
	const last = lastDay(month);
	const grid: GridWeek[] = [];
	let start = startOfWeek(firstDay(month), weekStartsOn);
	while (weeks === 'six' ? grid.length < 6 : start <= last) {
		const days = seven((index) => {
			const date = addDays(start, index);
			return { date, outside: monthOf(date) !== month };
		});
		grid.push({ number: isoWeek(start), days });
		start = addDays(start, 7);
	}
	return grid;
}

/** The seven weekdays in the order they are shown. */
export function weekdayOrder(weekStartsOn: Weekday = 'sunday'): Seven<Weekday> {
	const first = weekdays.indexOf(weekStartsOn);
	return seven((index) => weekdays[(first + index) % 7] as Weekday);
}

/** The number of the week that starts on this day. Any seven days in a row have one Thursday. */
function isoWeek(start: PlainDate): number {
	const thursday = addDays(start, (weekdays.indexOf('thursday') - dayOfWeek(start) + 7) % 7);
	const newYear = `${thursday.slice(0, 4)}-01-01`;
	const days = (Date.parse(thursday) - Date.parse(newYear)) / 86_400_000;
	return Math.floor(days / 7) + 1;
}
