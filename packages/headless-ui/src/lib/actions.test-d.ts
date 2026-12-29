// Type tests. `pnpm run check` fails if a wrong use below stops being an error.
import type { HTMLButtonAttributes } from 'svelte/elements';
import type { Action, ActionProps, ActionType } from './index.js';

type Equal<A, B> =
	(<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
const expectTrue = <T extends true>(): T | void => {};

expectTrue<Equal<ActionType, 'pressstart' | 'press' | 'pressend' | 'hoverstart' | 'hoverend'>>();

// The names must not clash with the DOM handlers a component also accepts.
expectTrue<Equal<keyof ActionProps & keyof HTMLButtonAttributes, never>>();

export const button: ActionProps<HTMLButtonElement> = {
	onpress(press) {
		expectTrue<Equal<typeof press.currentTarget, HTMLButtonElement>>();
		if (press.input === 'keyboard') return press.event.key;
		if (press.input === 'virtual') return press.event.detail;
		return press.event.pointerId;
	},
	onpressend(end) {
		if (!end.completed) {
			expectTrue<Equal<typeof end.event, Event | undefined>>();
		} else if (end.input === 'touch') {
			expectTrue<Equal<typeof end.event, PointerEvent>>();
		}
	},
	onhoverstart: undefined
};

export const wrong: ActionProps<HTMLButtonElement> = {
	onpress(press) {
		// @ts-expect-error `key` needs `input` narrowed to 'keyboard' first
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
		default:
			// Fails to compile when a new action is not handled above.
			return action satisfies never;
	}
}
