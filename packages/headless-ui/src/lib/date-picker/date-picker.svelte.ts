import { untrack } from 'svelte';
import type { Attachment } from 'svelte/attachments';
import { on } from 'svelte/events';
import type { PlainDate } from '../calendar/plain-date.js';
import type { DateRange } from '../calendar/selection.js';
import { usePopover } from '../popover/popover.svelte.js';
import {
	checkDate,
	popoverAfter,
	problemOf,
	readEntry,
	type AfterPick,
	type DateEntry,
	type DateLimits,
	type Picked,
	type PickedRange
} from './rules.js';

/** The popover with the calendar. Focus goes to one day, and back to where it was. */
function createPicker(afterPick: () => AfterPick, onclose?: () => void) {
	// `stay`, because `focusDay` moves it further in than `move` would.
	const popover = usePopover({ outsideClick: 'close', focusOnOpen: 'stay', onclose });

	/**
	 * Put it on an element around the calendar, inside the popover. On opening, focus goes to the day
	 * that Tab would reach. The popover shows after this runs, and the browser then follows `autofocus`.
	 */
	const focusDay: Attachment<HTMLElement> = (node) => {
		node.querySelector('[role="gridcell"][tabindex="0"]')?.setAttribute('autofocus', '');
	};

	return {
		popover,
		focusDay,
		picked(what: Picked) {
			if (popoverAfter(what, afterPick()) === 'close') popover.close();
		}
	};
}

/** Puts the first value back when the form is reset, as the browser does for its own controls. */
function resetWithForm(reset: () => void): Attachment<HTMLButtonElement | HTMLInputElement> {
	return (node) => (node.form ? on(node.form, 'reset', reset) : undefined);
}

export interface DatePickerOptions {
	value: PlainDate | undefined;
	onvaluechange: (value: PlainDate | undefined) => void;
	afterPick: AfterPick;
}

/** A button that opens a calendar for one day. Call it below a `Dialog.Provider`. */
export function createDatePicker(options: () => DatePickerOptions) {
	const { popover, focusDay, picked } = createPicker(() => options().afterPick);
	const first = untrack(() => options().value);
	return {
		popover,
		focusDay,
		resetWithForm: resetWithForm(() => options().onvaluechange(first)),
		/** Give it what the calendar changed the value to. */
		pick(value: PlainDate | undefined) {
			options().onvaluechange(value);
			picked('day');
		}
	};
}

export interface DateRangePickerOptions {
	value: PickedRange;
	onvaluechange: (value: PickedRange) => void;
	afterPick: AfterPick;
}

/** A button that opens a calendar for a range. The value changes only when both ends are picked. */
export function createDateRangePicker(options: () => DateRangePickerOptions) {
	let started = $state.raw<DateRange<'started'>>();
	const { popover, focusDay, picked } = createPicker(
		() => options().afterPick,
		() => (started = undefined)
	);
	const first = untrack(() => options().value);
	return {
		popover,
		focusDay,
		resetWithForm: resetWithForm(() => options().onvaluechange(first)),
		/** What to show: the range being picked, or else the value. */
		get range(): DateRange {
			return started ?? options().value;
		},
		/** Give it what the calendar changed the range to. */
		pick(range: DateRange) {
			if (range.name === 'started') {
				started = range;
				picked('range:started');
				return;
			}
			started = undefined;
			options().onvaluechange(range);
			if (range.name === 'complete') picked('range:complete');
		}
	};
}

export interface DateInputOptions extends DateLimits {
	value: PlainDate | undefined;
	onvaluechange: (value: PlainDate | undefined) => void;
	afterPick: AfterPick;
	format: (date: PlainDate) => string;
	parse: (text: string) => PlainDate | undefined;
	/** The message for a text that is not a value. The browser then does not submit the form. */
	message: (entry: DateEntry) => string | undefined;
}

/** A text field for a day, with a button that opens a calendar. */
export function createDateInput(options: () => DateInputOptions) {
	const { popover, focusDay, picked } = createPicker(() => options().afterPick);
	const first = untrack(() => options().value);

	/** The text as typed. Not set while the text is only the value, written out. */
	let typed = $state.raw<string>();
	/** Someone is typing, so it is too early to call the text wrong. */
	let typing = $state.raw(false);

	const read = (text: string) => readEntry(text, options().parse, options());
	const typedEntry = $derived(typed === undefined ? undefined : read(typed));
	/** Once the app sets another value, the typed text is out of date. */
	const current = $derived(
		typedEntry && valueOf(typedEntry) === options().value ? typedEntry : undefined
	);
	const text = $derived.by(() => {
		if (current && typed !== undefined) return typed;
		const { value, format } = options();
		return value === undefined ? '' : format(value);
	});
	const entry: DateEntry = $derived.by(() => {
		if (current) return current;
		const { value } = options();
		return value === undefined ? { name: 'empty' } : checkDate(value, options());
	});

	function set(value: PlainDate | undefined) {
		typed = undefined;
		typing = false;
		options().onvaluechange(value);
	}

	return {
		popover,
		focusDay,
		get text() {
			return text;
		},
		get entry() {
			return entry;
		},
		/** Why the text is not a value, once the person has left the field. */
		get problem() {
			return typing ? undefined : problemOf(entry);
		},
		/** Give it what the calendar changed the value to. */
		pick(value: PlainDate | undefined) {
			set(value);
			picked('day');
		},
		input(next: string) {
			typed = next;
			typing = true;
			options().onvaluechange(valueOf(read(next)));
		},
		/** The person is done typing. A valid day is written out in full; anything else stays. */
		leave() {
			typing = false;
			if (entry.name === 'valid' || entry.name === 'empty') typed = undefined;
		},
		/** Put it on the text field. */
		field: ((node) => {
			$effect(() => node.setCustomValidity(options().message(entry) ?? ''));
			return resetWithForm(() => set(first))(node);
		}) satisfies Attachment<HTMLInputElement>
	};
}

const valueOf = (entry: DateEntry) => (entry.name === 'valid' ? entry.date : undefined);
