import { tick } from 'svelte';
import { createAttachmentKey, type Attachment } from 'svelte/attachments';
import { press } from '../press.svelte.js';
import { dayMoves, moveForKey } from './day-moves.js';
import {
	monthGrid,
	weekdayOrder,
	weekdays,
	type GridDay,
	type MonthGridOptions
} from './month-grid.js';
import {
	addDays,
	addMonths,
	clampDate,
	firstDay,
	monthOf,
	monthsBetween,
	parseDate,
	plainDate,
	toUTC,
	type PlainDate,
	type PlainMonth
} from './plain-date.js';
import type { DayMark } from './selection.js';

export type CalendarOptions = MonthGridOptions & {
	/** The first month shown. */
	month: PlainMonth;
	onmonthchange: (month: PlainMonth) => void;
	/** How many months are shown side by side. The default is 1. */
	months?: number | undefined;
	/** Required, because the default would be the browser's, which the server does not know. */
	locale: string;
	/** Required, because it depends on a time zone. `dateIn('Asia/Seoul')` gives it. */
	today: PlainDate;
	min?: PlainDate | undefined;
	max?: PlainDate | undefined;
	/** Days that cannot be picked. The keyboard still reaches them, so they can be read. */
	disabled?: ((date: PlainDate) => boolean) | undefined;
	mark: (date: PlainDate) => DayMark;
	/** Whether more than one day can be selected, for screen readers. */
	multiselectable?: boolean | undefined;
	/** Runs for a day that is not disabled. */
	onpick: (date: PlainDate) => void;
};

export type CalendarDay = GridDay & {
	/** The day number in the locale's digits. */
	readonly text: string;
	readonly today: boolean;
	readonly disabled: boolean;
	readonly mark: DayMark;
};

/** A year short of the dates that can be written, so that every move from here has one. */
const FIRST = plainDate('0002-01-01');
const LAST = plainDate('9998-12-31');

/**
 * The state, keyboard and accessibility of a calendar, without markup. Spread `gridProps` on a
 * `<table>` for each month and `dayProps` on a `<td>` for each day.
 *
 * Call it while a component is being created, like other runes.
 */
export function createCalendar(options: () => CalendarOptions) {
	const min = $derived(clampDate(options().min ?? FIRST, FIRST, LAST));
	const max = $derived(clampDate(options().max ?? LAST, FIRST, LAST));
	const count = $derived(Math.max(1, Math.floor(options().months ?? 1)));
	const locale = $derived(options().locale);
	const formats = $derived(createFormats(locale));

	/** Where the keyboard was last. */
	let active = $state.raw<PlainDate>();
	const grids = new Set<HTMLElement>();

	const isDisabled = (date: PlainDate) =>
		date < min || date > max || (options().disabled?.(date) ?? false);

	const isVisible = (date: PlainDate) => {
		const distance = monthsBetween(options().month, monthOf(date));
		return distance >= 0 && distance < count;
	};

	const months = $derived(
		Array.from({ length: count }, (_, index) => {
			const month = addMonths(options().month, index);
			return {
				month,
				label: formats.month.format(toUTC(firstDay(month))),
				weeks: monthGrid(month, options()).map((week) => ({
					number: week.number,
					days: week.days.map(
						(day): CalendarDay => ({
							...day,
							text: formats.number.format(Number(day.date.slice(8))),
							today: day.date === options().today,
							disabled: isDisabled(day.date),
							mark: options().mark(day.date)
						})
					)
				}))
			};
		})
	);

	/** The one day that Tab reaches. */
	const tabStop = $derived.by(() => {
		if (active && isVisible(active)) return active;
		const shown = months.flatMap(({ weeks }) =>
			weeks.flatMap(({ days }) => days.filter((day) => !day.outside))
		);
		const day =
			shown.find((day) => day.mark !== 'none') ??
			shown.find((day) => day.today) ??
			shown.find((day) => day.date >= min);
		return day?.date;
	});

	const weekdayLabels = $derived(
		weekdayOrder(options().weekStartsOn).map((weekday) => {
			// 4 January 1970 was a Sunday.
			const date = toUTC(addDays(plainDate('1970-01-04'), weekdays.indexOf(weekday)));
			return {
				weekday,
				short: formats.weekdayShort.format(date),
				long: formats.weekdayLong.format(date)
			};
		})
	);

	/** Whether the month has a day between `min` and `max`. */
	const inBounds = (month: PlainMonth) => monthOf(min) <= month && month <= monthOf(max);

	function show(month: PlainMonth) {
		if (month !== options().month) options().onmonthchange(month);
	}

	function step(by: 1 | -1) {
		if (canStep(by)) show(addMonths(options().month, by));
	}

	function canStep(by: 1 | -1) {
		const edge = by === 1 ? count - 1 : 0;
		return inBounds(addMonths(options().month, edge + by));
	}

	/** Shows the day's month if needed, then moves focus to it. */
	async function moveTo(date: PlainDate) {
		active = date;
		if (!isVisible(date)) {
			const later = date > firstDay(options().month);
			show(addMonths(monthOf(date), later ? 1 - count : 0));
			await tick();
		}
		for (const grid of grids) {
			const cell = grid.querySelector<HTMLElement>(`[data-date="${date}"]:not([data-outside])`);
			if (cell) return cell.focus();
		}
	}

	function onkeydown(event: KeyboardEvent & { currentTarget: HTMLElement }) {
		const from = dateOf(event.target);
		if (!from || event.defaultPrevented) return;
		const direction = getComputedStyle(event.currentTarget).direction === 'rtl' ? 'rtl' : 'ltr';
		const move = moveForKey(event, direction);
		if (!move) return;
		event.preventDefault();
		moveTo(clampDate(dayMoves[move](from, options().weekStartsOn ?? 'sunday'), min, max));
	}

	function onfocusin(event: FocusEvent) {
		const date = dateOf(event.target);
		if (date && isVisible(date)) active = date;
	}

	// One attachment for every day. It reads the day from the element, so redrawing the days does not
	// restart it in the middle of a press.
	const pressDay = press<HTMLElement>(() => ({
		onpress: ({ currentTarget }) => {
			const date = dateOf(currentTarget);
			if (!date || isDisabled(date)) return;
			options().onpick(date);
			// A day outside the month: its own month is shown, and the pressed element may be gone.
			if (!isVisible(date)) moveTo(date);
		}
	}));
	const pressKey = createAttachmentKey();

	const keepGrid: Attachment<HTMLElement> = (grid) => {
		grids.add(grid);
		return () => grids.delete(grid);
	};
	const gridKey = createAttachmentKey();

	const stepProps = (by: 1 | -1) =>
		({
			type: 'button',
			'aria-label': formats.relative.format(by, 'month'),
			// Not `disabled`, which would drop focus from the button when the last month is reached.
			'aria-disabled': !canStep(by),
			onclick: () => step(by)
		}) as const;

	return {
		get months() {
			return months;
		},
		/** The names above the columns, in order. */
		get weekdays() {
			return weekdayLabels;
		},
		/** Names of the parts of a date in the locale, to label controls with. */
		get names() {
			return formats.names;
		},
		/** For a month menu: the months of the first shown year. */
		get monthChoices() {
			const year = options().month.slice(0, 4);
			return Array.from({ length: 12 }, (_, index) => {
				const month = `${year}-${String(index + 1).padStart(2, '0')}` as PlainMonth;
				return {
					month,
					label: formats.monthOnly.format(toUTC(firstDay(month))),
					disabled: !inBounds(month)
				};
			});
		},
		/** For a year menu: from `min` to `max`, or 100 years back and 10 ahead where there is none. */
		get yearChoices() {
			const shown = Number(options().month.slice(0, 4));
			const now = Number(options().today.slice(0, 4));
			const from = options().min ? Number(min.slice(0, 4)) : Math.max(1, now - 100);
			const to = options().max ? Number(max.slice(0, 4)) : Math.min(9999, now + 10);
			const first = Math.min(from, shown);
			return Array.from({ length: Math.max(to, shown) - first + 1 }, (_, index) => {
				const year = first + index;
				const month = `${String(year).padStart(4, '0')}${options().month.slice(4)}` as PlainMonth;
				return {
					// The same month of that year, or the nearest one inside the bounds.
					month: monthOf(clampDate(firstDay(month), firstDay(monthOf(min)), max)),
					label: formats.year.format(toUTC(firstDay(month)))
				};
			});
		},
		show,
		get previousProps() {
			return stepProps(-1);
		},
		get nextProps() {
			return stepProps(1);
		},
		gridProps: (label: string) =>
			({
				role: 'grid',
				'aria-label': label,
				'aria-multiselectable': options().multiselectable ? true : undefined,
				onkeydown,
				onfocusin,
				[gridKey]: keepGrid
			}) as const,
		dayProps: (day: CalendarDay) =>
			({
				role: 'gridcell',
				tabindex: !day.outside && day.date === tabStop ? 0 : -1,
				'aria-label': formats.day.format(toUTC(day.date)),
				'aria-selected': day.mark !== 'none',
				'aria-disabled': day.disabled ? true : undefined,
				'aria-current': day.today ? 'date' : undefined,
				'data-date': day.date,
				'data-mark': day.mark,
				'data-outside': day.outside ? '' : undefined,
				[pressKey]: pressDay
			}) as const
	};
}

export type Calendar = ReturnType<typeof createCalendar>;

const dateOf = (target: EventTarget | null) =>
	target instanceof HTMLElement ? parseDate(target.dataset['date'] ?? '') : undefined;

function createFormats(locale: string) {
	// The grid is Gregorian, so the names must be too, even where the locale has another calendar.
	const date = (options: Intl.DateTimeFormatOptions) =>
		new Intl.DateTimeFormat(locale, { ...options, calendar: 'gregory', timeZone: 'UTC' });
	const fields = new Intl.DisplayNames(locale, { type: 'dateTimeField' });
	return {
		month: date({ year: 'numeric', month: 'long' }),
		monthOnly: date({ month: 'long' }),
		year: date({ year: 'numeric' }),
		day: date({ dateStyle: 'full' }),
		weekdayShort: date({ weekday: 'short' }),
		weekdayLong: date({ weekday: 'long' }),
		number: new Intl.NumberFormat(locale, { useGrouping: false }),
		relative: new Intl.RelativeTimeFormat(locale, { numeric: 'auto' }),
		names: {
			month: fields.of('month') ?? 'month',
			year: fields.of('year') ?? 'year',
			week: fields.of('weekOfYear') ?? 'week'
		}
	};
}
