// Type tests. `pnpm run check` fails if a wrong use below stops being an error.
import type { HTMLButtonAttributes } from 'svelte/elements';
import type { Action, ActionProps, ActionType } from './index.js';

type Equal<A, B> =
	(<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
const expectTrue = <T extends true>(): T | void => {};

expectTrue<
	Equal<
		ActionType,
		| 'pressstart'
		| 'press'
		| 'pressend'
		| 'hoverstart'
		| 'hoverend'
		| 'focusstart'
		| 'focusend'
		| 'focusvisiblestart'
		| 'focusvisibleend'
	>
>();

// The names must not clash with the DOM handlers a component also accepts.
expectTrue<Equal<keyof ActionProps & keyof HTMLButtonAttributes, never>>();

export const button: ActionProps<HTMLButtonElement> = {
	onpress(press) {
		expectTrue<Equal<typeof press.currentTarget, HTMLButtonElement>>();
		expectTrue<Equal<typeof press.event, MouseEvent>>();
	},
	onpressstart(start) {
		if (start.input === 'keyboard') return void start.event.key;
		if (start.input === 'virtual') return void start.event.detail;
		return void start.event.pointerId;
	},
	onpressend(end) {
		if (!end.completed) {
			expectTrue<Equal<typeof end.event, Event | undefined>>();
		} else {
			expectTrue<Equal<typeof end.event, MouseEvent>>();
		}
	},
	onhoverstart: undefined
};

export const wrong: ActionProps<HTMLButtonElement> = {
	onpressstart(start) {
		// @ts-expect-error `key` needs `input` narrowed to 'keyboard' first
		void start.event.key;
	},
	onpress(press) {
		// @ts-expect-error a press is always a click, even from a key
		void press.event.key;
		// @ts-expect-error not an input
		void (press.input === 'finger');
		// @ts-expect-error actions are read-only
		press.input = 'mouse';
	},
	onhoverstart(hover) {
		// @ts-expect-error touch cannot hover
		void (hover.input === 'touch');
	},
	onhoverend(hover) {
		// @ts-expect-error disabling or removing the element ends a hover with no event
		void hover.event.pointerId;
	},
	onfocusvisiblestart(focus) {
		// @ts-expect-error a key can show focus later, so this may not be a FocusEvent
		void focus.event?.relatedTarget;
	},
	// @ts-expect-error not an action
	onpresss() {}
};

export function describe(action: Action): string {
	switch (action.type) {
		case 'pressstart':
		case 'press':
		case 'pressend':
			return action.input;
		case 'hoverstart':
		case 'hoverend':
			return action.input;
		case 'focusstart':
		case 'focusend':
		case 'focusvisiblestart':
		case 'focusvisibleend':
			return action.type;
		default:
			// Fails to compile when a new action is not handled above.
			return action satisfies never;
	}
}
