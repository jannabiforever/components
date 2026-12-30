// Type tests. `pnpm run check` fails if a wrong use below stops being an error.
import type { ButtonProps } from './index.js';

type Equal<A, B> =
	(<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
const expectTrue = <T extends true>(): T | void => {};

export const save: ButtonProps = {
	type: 'submit',
	form: 'profile',
	'aria-describedby': 'hint',
	onpress(press) {
		expectTrue<Equal<typeof press.currentTarget, HTMLButtonElement>>();
	},
	onpressstart(start) {
		if (start.input === 'keyboard') void start.event.key;
	},
	onpresschange(pressed) {
		expectTrue<Equal<typeof pressed, boolean>>();
	}
};

// One object each, because only the first unknown property of an object is reported.
export const wrong: ButtonProps[] = [
	// @ts-expect-error null would remove the attribute, and the browser would submit
	{ type: null },
	// @ts-expect-error a button does not navigate
	{ href: '/home' },
	// @ts-expect-error nothing reports hover yet
	{ onhoverstart() {} }
];
