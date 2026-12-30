// Type tests. `pnpm run check` fails if a rule is broken or a wrong use stops being an error.
import { createRovingGroup } from './roving.svelte.js';
import type { rovingKeys, RovingAxis, RovingMove } from './rules.js';

const expectNever = <T extends never>(): T | void => {};

type Keys = typeof rovingKeys;
type Opposite = { next: 'previous'; previous: 'next'; first: 'first'; last: 'last' };

/** Axes and directions where some move has no key. */
type Unreachable = {
	[Axis in RovingAxis]: {
		[Dir in keyof Keys[Axis]]: Exclude<RovingMove, Keys[Axis][Dir][keyof Keys[Axis][Dir]]>;
	}[keyof Keys[Axis]];
}[RovingAxis];
expectNever<Unreachable>();

/** Left and right that do not swap in a right-to-left page. */
type NotMirrored = {
	[Axis in 'horizontal' | 'both']: {
		[Key in 'ArrowLeft' | 'ArrowRight']: Keys[Axis]['rtl'][Key] extends Opposite[Keys[Axis]['ltr'][Key]]
			? never
			: [Axis, Key];
	}['ArrowLeft' | 'ArrowRight'];
}['horizontal' | 'both'];
expectNever<NotMirrored>();

// @ts-expect-error every choice must be stated
createRovingGroup(() => ({ axis: 'horizontal', ends: 'wrap', disabledItems: 'skip' }));
createRovingGroup(() => ({
	// @ts-expect-error not an axis
	axis: 'diagonal',
	ends: 'wrap',
	disabledItems: 'skip',
	entry: 'current'
}));
