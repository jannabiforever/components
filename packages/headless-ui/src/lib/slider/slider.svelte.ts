import { untrack } from 'svelte';
import type { Attachment } from 'svelte/attachments';
import { on } from 'svelte/events';
import {
	elementControl,
	inputControl,
	type ElementControlProps,
	type InputControlProps,
	type OwnControlProps
} from '../field/index.js';
import {
	fractionOf,
	moveForKey,
	moveThumb,
	thumbAt,
	type RangeThumb,
	type SliderCollision,
	type SliderOrientation,
	type SliderRange,
	type SliderScale
} from './rules.js';

interface SharedOptions extends Omit<OwnControlProps, 'required'>, SliderScale {
	readonly orientation: SliderOrientation;
}

export interface SliderOptions extends SharedOptions {
	readonly value: number;
	/** Runs when the user moves the thumb or resets the form. */
	readonly setValue: (value: number) => void;
}

export interface RangeSliderOptions extends SharedOptions {
	readonly value: SliderRange;
	/** Runs when the user moves a thumb or resets the form. */
	readonly setValue: (value: SliderRange) => void;
	readonly collision: SliderCollision;
	/** Names the lower and the upper thumb. */
	readonly labels: readonly [string, string];
	/** What a screen reader says in place of each number. */
	readonly valueTexts?: readonly [string, string] | undefined;
	/** The form names of the lower and the upper value. Without them, nothing is sent. */
	readonly names?: readonly [string, string] | undefined;
	/** The id of the form, if the slider is outside it. */
	readonly form?: string | undefined;
}

export type SliderInputProps = Omit<InputControlProps, 'required'> & {
	type: 'range';
	min: number;
	max: number;
	step: number;
	defaultValue: number;
	'aria-orientation': 'vertical' | undefined;
};

export type RangeSliderInputProps = SliderInputProps & {
	name: string | undefined;
	form: string | undefined;
	'aria-label': string;
	'aria-valuetext': string | undefined;
};

/** What the wiring needs to know about a slider with any number of thumbs. */
interface Thumbs {
	readonly inputs: HTMLInputElement[];
	readonly initial: readonly number[];
	scale(): SliderScale;
	values(): readonly number[];
	move(thumb: number, to: number): void;
	reset(): void;
}

function inputProps(
	{ min, max, step, orientation }: SharedOptions,
	{ required: _, ...props }: InputControlProps,
	initial: number
): SliderInputProps {
	return {
		...props,
		type: 'range',
		min,
		max,
		step,
		// After the scale, or the browser would fit it to 0 to 100.
		defaultValue: initial,
		'aria-orientation': orientation === 'vertical' ? 'vertical' : undefined
	};
}

function render({ inputs, values }: Thumbs) {
	for (const [index, value] of values().entries()) {
		const input = inputs[index];
		if (input) input.value = String(value);
	}
}

const send = (input: HTMLInputElement, type: 'input' | 'change') =>
	input.dispatchEvent(new Event(type, { bubbles: true }));

// Not the computed `direction`, which a vertical slider uses to put its minimum at the bottom.
const directionOf = (element: Element) => (element.matches(':dir(rtl)') ? 'rtl' : 'ltr');

const attachInput =
	(thumbs: Thumbs, index: number): Attachment<HTMLInputElement> =>
	(input) => {
		thumbs.inputs[index] = input;

		untrack(() => {
			// Moved in the server's HTML before this code arrived.
			const { min, max, step } = thumbs.scale();
			const early = Number(input.value);
			const expected = min + fractionOf({ min, max, step }, thumbs.initial[index]!) * (max - min);
			if (Math.abs(early - expected) > step / 2) thumbs.move(index, early);
		});

		$effect(() => {
			// The browser changes the value itself when the scale changes, so write it again.
			const { min, max, step } = thumbs.scale();
			void [min, max, step];
			render(thumbs);
		});

		const offs = [
			on(input, 'input', () => {
				thumbs.move(index, Number(input.value));
				// The value may have ended up elsewhere: at the other thumb, or where the app wants it.
				render(thumbs);
			}),
			on(input, 'keydown', (event) => {
				if (event.altKey || event.ctrlKey || event.metaKey) return;
				const move = moveForKey(event.key, directionOf(input));
				if (!move) return;
				event.preventDefault();
				const before = input.value;
				if (move === 'more') input.stepUp();
				else if (move === 'less') input.stepDown();
				else input.value = input[move];
				if (input.value === before) return;
				send(input, 'input');
				if (input.value !== before) send(input, 'change');
			}),
			on(input.ownerDocument, 'reset', (event) => {
				// Later listeners can still cancel the reset. A microtask would run before them when the
				// user, not a script, starts it.
				setTimeout(() => {
					if (!event.defaultPrevented && input.form === event.target) thumbs.reset();
				});
			})
		];
		return () => offs.forEach((off) => off());
	};

/**
 * One `<input type="range">`. The browser handles the pointer, and the arrow keys are handled here
 * because browsers disagree on them.
 */
export function createSlider(own: () => SliderOptions): {
	readonly props: SliderInputProps;
	/** How far along the track the thumb is, from 0 to 1. */
	readonly fraction: number;
	readonly attach: Attachment<HTMLInputElement>;
} {
	const control = inputControl(own);
	const initial = own().value;
	const thumbs: Thumbs = {
		inputs: [],
		initial: [initial],
		scale: own,
		values: () => [own().value],
		move: (_, to) => own().setValue(to),
		reset: () => own().setValue(initial)
	};
	return {
		get props() {
			return inputProps(own(), control.props, initial);
		},
		get fraction() {
			return fractionOf(own(), own().value);
		},
		attach: attachInput(thumbs, 0)
	};
}

export type RangeSliderProps = ElementControlProps<'group'> & { tabindex: -1 };

/**
 * Two `<input type="range">` on top of each other in a group. The Field's label and description
 * belong to the group, and `labels` name the thumbs.
 *
 * The inputs must fill the group and have `pointer-events: none`: the group handles the pointer,
 * because the upper input would cover the lower one. A thumb must be as long as the group is thick.
 */
export function createRangeSlider(own: () => RangeSliderOptions): {
	readonly props: RangeSliderProps;
	readonly inputs: readonly {
		readonly props: RangeSliderInputProps;
		readonly attach: Attachment<HTMLInputElement>;
	}[];
	/** How far along the track each thumb is, from 0 to 1. */
	readonly fractions: SliderRange;
	readonly attach: Attachment<HTMLElement>;
} {
	const group = elementControl({ role: 'group', labelClick: 'focus' }, own);
	const initial = own().value;
	const elements: HTMLInputElement[] = [];
	const values = (): SliderRange => {
		const [a, b] = own().value;
		return a <= b ? [a, b] : [b, a];
	};
	const thumbs: Thumbs = {
		inputs: elements,
		initial: untrack(values),
		scale: own,
		values,
		move(thumb, to) {
			const { collision, setValue } = own();
			// What the browser shows, which is on a step even if the app's value is not.
			const other = Number(elements[1 - thumb]?.value ?? values()[1 - thumb]);
			setValue(moveThumb(collision, thumb as RangeThumb, to, other));
		},
		reset: () => own().setValue(initial)
	};

	const inputs = ([0, 1] as const).map((index) => {
		const control = inputControl(() => ({
			disabled: own().disabled,
			'aria-invalid': own()['aria-invalid'],
			'aria-label': own().labels[index]
		}));
		return {
			get props() {
				const { labels, names, form, valueTexts } = own();
				return {
					...inputProps(own(), control.props, thumbs.initial[index]!),
					// The group has it. Repeating it here would say it three times.
					'aria-describedby': undefined,
					'aria-label': labels[index],
					'aria-valuetext': valueTexts?.[index],
					name: names?.[index],
					form
				};
			},
			attach: attachInput(thumbs, index)
		};
	});

	const attach: Attachment<HTMLElement> = (node) => {
		let drag: { thumb: RangeThumb | undefined; grip: number; start: SliderRange } | undefined;

		// Like the browser, no focus ring for a press.
		const focus = (thumb: RangeThumb) =>
			elements[thumb]!.focus({ preventScroll: true, focusVisible: false });

		const shown = () => elements.map((input) => Number(input.value)) as SliderRange;

		/** The value under the pointer, and how much of the scale half a thumb covers. */
		function read(event: PointerEvent) {
			const { min, max, orientation } = own();
			const box = node.getBoundingClientRect();
			const vertical = orientation === 'vertical';
			const thumb = vertical ? box.width : box.height;
			const length = (vertical ? box.height : box.width) - thumb;
			const from = vertical
				? box.bottom - event.clientY
				: directionOf(node) === 'rtl'
					? box.right - event.clientX
					: event.clientX - box.left;
			const perPixel = (max - min) / length;
			return { at: min + (from - thumb / 2) * perPixel, half: (thumb / 2) * perPixel };
		}

		function follow(event: PointerEvent) {
			if (!drag) return;
			const to = read(event).at - drag.grip;
			if (drag.thumb === undefined) {
				drag.thumb = thumbAt(shown(), to, own().step);
				if (drag.thumb === undefined) return;
				focus(drag.thumb);
			}
			const input = elements[drag.thumb]!;
			const before = input.value;
			input.value = String(to);
			if (input.value !== before) send(input, 'input');
		}

		const offs = [
			// Keeps the focus where pointerdown puts it.
			on(node, 'mousedown', (event) => event.preventDefault()),
			on(node, 'pointerdown', (event) => {
				if (event.button !== 0 || !event.isPrimary || elements[0]!.matches(':disabled')) return;
				const start = shown();
				const { at, half } = read(event);
				const thumb = thumbAt(start, at, own().step);
				const under = start[thumb ?? 0];
				// Pressing a thumb off its centre does not move it.
				const grip = Math.abs(at - under) <= half ? at - under : 0;
				drag = { thumb: start[0] === start[1] ? undefined : thumb, grip, start };
				node.setPointerCapture(event.pointerId);
				// With both in one place, take one that can still move.
				focus(drag.thumb ?? (fractionOf(own(), start[1]) > 0 ? 0 : 1));
				follow(event);
			}),
			on(node, 'pointermove', follow),
			on(node, 'pointerup', () => {
				if (!drag) return;
				const { thumb, start } = drag;
				drag = undefined;
				if (thumb !== undefined && String(shown()) !== String(start)) send(elements[thumb]!, 'change');
			}),
			// The touch turned out to scroll the page.
			on(node, 'pointercancel', () => {
				if (!drag) return;
				const { thumb, start } = drag;
				drag = undefined;
				if (thumb === undefined || String(shown()) === String(start)) return;
				own().setValue(start);
				render(thumbs);
				send(elements[thumb]!, 'input');
			}),
			// A click on the Field's label focuses the group.
			on(node, 'focus', () => elements[0]!.focus())
		];
		return () => offs.forEach((off) => off());
	};

	return {
		get props() {
			return { ...group.props, tabindex: -1 as const };
		},
		inputs,
		get fractions() {
			const [lower, upper] = values();
			return [fractionOf(own(), lower), fractionOf(own(), upper)] as SliderRange;
		},
		attach
	};
}
