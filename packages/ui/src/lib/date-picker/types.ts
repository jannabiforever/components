import type { PlainDate, PlainMonth } from '@jannabiforever/headless-ui/calendar';
import type {
	AfterPick,
	DateLimits,
	DateProblem,
	PickedRange
} from '@jannabiforever/headless-ui/date-picker';
import type { HTMLInputAttributes } from 'svelte/elements';
import type { ButtonProps } from '../button/index.js';
import type { CalendarBaseProps, CalendarProps, RangeCalendarProps } from '../calendar/index.js';

/** What the calendar in the popover takes. */
export interface PickerCalendarProps
	extends
		DateLimits,
		Pick<
			CalendarBaseProps,
			| 'locale'
			| 'today'
			| 'months'
			| 'weekStartsOn'
			| 'weeks'
			| 'caption'
			| 'outsideDays'
			| 'weekNumbers'
			| 'cellSize'
			| 'day'
		> {
	/** The first month shown while nothing is selected. The default is the month of `today`. */
	month?: PlainMonth | undefined;
}

interface PickerBaseProps extends PickerCalendarProps {
	/** What the popover does once the value is set. The default is `'close'`. */
	afterPick?: AfterPick | undefined;
}

type TriggerProps = Omit<
	ButtonProps,
	keyof PickerBaseProps | 'children' | 'name' | 'type' | 'value' | 'popovertarget'
>;

export type DatePickerProps = TriggerProps &
	PickerBaseProps & {
		value?: PlainDate | undefined;
		/** What the button says while there is no value. */
		placeholder: string;
		/** Submits the value with a form, written `2026-12-30`, or as an empty text. */
		name?: string | undefined;
		/** What picking the selected day again does. The default is `'keep'`. */
		repick?: CalendarProps['repick'];
	};

export type DateRangePickerProps = TriggerProps &
	PickerBaseProps & {
		/** Never half a range: it changes once both ends are picked. */
		value?: PickedRange | undefined;
		placeholder: string;
		/** Submits each end with a form, written `2026-12-30`, or as an empty text. */
		names?: { readonly start: string; readonly end: string } | undefined;
		/** Whether a range may have unavailable days inside it. The default is `'restart'`. */
		acrossDisabled?: RangeCalendarProps['acrossDisabled'];
	};

export type DateInputProps = Omit<
	HTMLInputAttributes,
	keyof PickerBaseProps | 'children' | 'name' | 'type' | 'value' | 'defaultValue' | 'defaultvalue'
> &
	PickerBaseProps & {
		/** Not set while the text is not a day that is allowed. */
		value?: PlainDate | undefined;
		/** Names the button that opens the calendar. */
		calendarLabel: string;
		/**
		 * Why a text is not a value. The browser shows it instead of submitting the form. To show it
		 * under the field as well, use `onproblemchange`.
		 */
		messages: Readonly<Record<DateProblem, string>>;
		/** Runs when the person leaves the field with a wrong text, and when that is solved. */
		onproblemchange?: ((problem: DateProblem | undefined) => void) | undefined;
		/** Reads what the locale's own format does not, such as "tomorrow". */
		parse?: ((text: string) => PlainDate | undefined) | undefined;
		name?: string | undefined;
	};
