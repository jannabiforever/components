// Type tests. `pnpm run check` fails if a wrong use below stops being an error.
import type { ToggleProps } from './index.js';

export const bold: ToggleProps = {
	on: true,
	disabled: false,
	'aria-label': 'Bold',
	onpress: ({ currentTarget }) => currentTarget.blur()
};

// One object each, because only the first unknown property of an object is reported.
export const wrong: ToggleProps[] = [
	// @ts-expect-error on or off, with nothing in between
	{ on: 'mixed' },
	// @ts-expect-error `on` sets this
	{ 'aria-pressed': true },
	// @ts-expect-error a switch is another component
	{ role: 'switch' },
	// @ts-expect-error it never submits a form
	{ type: 'submit' },
	// @ts-expect-error it would still toggle, so use `disabled`
	{ 'aria-disabled': true }
];
