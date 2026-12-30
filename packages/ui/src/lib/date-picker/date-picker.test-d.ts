// Type tests. `pnpm run check` fails if a wrong use below stops being an error.
import { plainDate } from '@jannabiforever/headless-ui/calendar';
import type { DateInputProps, DatePickerProps, DateRangePickerProps } from './index.js';

const calendar = { locale: 'ko-KR', today: plainDate('2026-12-30') };
const messages = { unreadable: '', 'before-min': '', 'after-max': '', unavailable: '' };

export const right: DatePickerProps = {
	...calendar,
	placeholder: 'Pick a date',
	disabled: true,
	unavailable: (date) => date < calendar.today,
	size: 'sm'
};

export const wrong: DatePickerProps[] = [
	// @ts-expect-error an empty button would say nothing
	{ ...calendar },
	// @ts-expect-error a text is not a date until it is read
	{ ...calendar, placeholder: '', value: '2026-12-30' },
	// @ts-expect-error the button is off or on; days that cannot be picked are `unavailable`
	{ ...calendar, placeholder: '', disabled: () => true }
];

export const half: DateRangePickerProps = {
	...calendar,
	placeholder: '',
	// @ts-expect-error a value is never half a range
	value: { name: 'started', start: calendar.today }
};

export const inputs: DateInputProps[] = [
	{ ...calendar, calendarLabel: 'Open calendar', messages },
	// @ts-expect-error the button with only an icon needs a name
	{ ...calendar, messages },
	// @ts-expect-error every problem needs its message
	{ ...calendar, calendarLabel: 'Open calendar', messages: { unreadable: '' } }
];
