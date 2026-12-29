// Type tests. `pnpm run check` fails if a rule changes or a wrong use stops being an error.
import type { AfterEscape, EscapeRules } from './rules.js';

type Equal<A, B> =
	(<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
const expectTrue = <T extends true>(): T | void => {};

/** A popover closes along with the dialog above it. Everything else closes one at a time. */
type Example = {
	dialog: { dialog: 'stop'; popover: 'stop' };
	popover: { dialog: 'continue'; popover: 'stop' };
};

expectTrue<
	Equal<
		AfterEscape<Example, ['dialog', 'popover', 'dialog', 'popover']>,
		['dialog', 'popover', 'dialog']
	>
>();
expectTrue<Equal<AfterEscape<Example, ['dialog', 'popover', 'dialog']>, ['dialog']>>();
expectTrue<Equal<AfterEscape<Example, ['dialog']>, []>>();

export const missingPair: EscapeRules = {
	dialog: { dialog: 'stop', popover: 'stop' },
	// @ts-expect-error says nothing about a dialog on a popover
	popover: { popover: 'stop' }
};

export const unknownStep: EscapeRules = {
	// @ts-expect-error leaving it to the browser is not a choice
	dialog: { dialog: 'browser', popover: 'stop' },
	popover: { dialog: 'stop', popover: 'stop' }
};
