// Type tests. `pnpm run check` fails if a rule is broken or a wrong use stops being an error.
import type { ComponentProps } from 'svelte';
import {
	useDirection,
	type arrowSides,
	type Direction,
	type DirectionProvider,
	type physicalSides
} from './index.js';

const expectNever = <T extends never>(): T | void => {};

type Props = ComponentProps<typeof DirectionProvider>;
declare const children: Props['children'];

({ direction: 'rtl', children }) satisfies Props;
// @ts-expect-error the direction must be stated
({ children }) satisfies Props;
// @ts-expect-error `auto` is only known once the browser has read the text
({ direction: 'auto', children }) satisfies Props;
// @ts-expect-error a missing direction is not the default one
({ direction: undefined, children }) satisfies Props;

// @ts-expect-error only the provider sets it
useDirection().current = 'rtl';

type Sides = typeof physicalSides;
type Arrows = typeof arrowSides;
type KeyOf = { left: 'ArrowLeft'; right: 'ArrowRight' };

/** Sides whose arrow key does not point back at them. */
type Disagreeing = {
	[Dir in Direction]: {
		[Side in 'start' | 'end']: Arrows[Dir][KeyOf[Sides[Dir][Side]]] extends Side
			? never
			: [Dir, Side];
	}['start' | 'end'];
}[Direction];
expectNever<Disagreeing>();

/** Sides that do not swap between the two directions. */
type NotMirrored = {
	[Side in 'start' | 'end']: Sides['ltr'][Side] extends Sides['rtl'][Side] ? Side : never;
}['start' | 'end'];
expectNever<NotMirrored>();
