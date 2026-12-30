import type {
	CalendarDay,
	CalendarOptions,
	DateRange,
	PlainDate,
	PlainMonth,
	RangePickOptions,
	Repick
} from '@jannabiforever/headless-ui/calendar';
import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';

/** `'menus'` replaces the month and year with two menus, to jump far. */
export type CalendarCaption = 'label' | 'menus';

export interface CalendarBaseProps
	extends
		Omit<HTMLAttributes<HTMLDivElement>, 'children'>,
		Pick<
			CalendarOptions,
			'locale' | 'today' | 'min' | 'max' | 'disabled' | 'months' | 'weekStartsOn' | 'weeks'
		> {
	/** The first month shown. It starts at the selected day, or else today. */
	month?: PlainMonth | undefined;
	caption?: CalendarCaption | undefined;
	/** Whether to fill the first and last week with days of other months. The default is `true`. */
	outsideDays?: boolean | undefined;
	/** Shows ISO 8601 week numbers. */
	weekNumbers?: boolean | undefined;
	/** The height and least width of a day, as a CSS length. The default is `--ui-control-sm`. */
	cellSize?: string | undefined;
	/** What a day shows instead of its number. Its accessible name stays the full date. */
	day?: Snippet<[CalendarDay]> | undefined;
}

export interface CalendarProps extends CalendarBaseProps {
	value?: PlainDate | undefined;
	/** What picking the selected day again does. The default is `'keep'`. */
	repick?: Repick | undefined;
}

export interface MultiCalendarProps extends CalendarBaseProps {
	/** In order, from first to last. */
	value?: readonly PlainDate[] | undefined;
}

export interface RangeCalendarProps extends CalendarBaseProps {
	/** A range is `empty`, `started` with only a `start`, or `complete`. */
	value?: DateRange | undefined;
	/** Whether a range may have disabled days inside it. The default is `'restart'`. */
	acrossDisabled?: RangePickOptions['acrossDisabled'] | undefined;
}

export interface CalendarFrameProps
	extends CalendarBaseProps, Pick<CalendarOptions, 'mark' | 'onpick' | 'multiselectable'> {
	/** Where the first month shown starts, when the app does not set `month`. */
	selected: PlainDate | undefined;
}
