// Type tests. `pnpm run check` fails if a wrong use below stops being an error.
import type { ComponentProps } from 'svelte';
import type { DialogHandle } from '../dialog/dialog.svelte.js';
import type Content from './Content.svelte';
import type { DragMachine } from './drag-machine.js';
import type { SnapPoint } from './gesture.js';
import type { SnapPoints } from './types.js';

type Props<Points extends SnapPoints> = ComponentProps<
	typeof Content<string, boolean, Points>
>;
declare const of: DialogHandle<string, boolean>;
declare const children: Props<readonly ['full']>['children'];
const explicit = { of, children, side: 'bottom', swipe: 'close', outsideClick: 'stay' } as const;

export const right = [
	explicit satisfies Props<readonly ['full']>,
	{ ...explicit, snapPoints: ['30%', '400px', 'full'], snap: '400px' } satisfies Props<
		readonly ['30%', '400px', 'full']
	>
];

// @ts-expect-error what an outside click does must be said
({ of, children, side: 'bottom', swipe: 'close' }) satisfies Props<readonly ['full']>;
// @ts-expect-error not one of the snap points
({ ...explicit, snapPoints: ['30%', 'full'], snap: '50%' }) satisfies Props<readonly ['30%', 'full']>;
// @ts-expect-error a number does not say whether it is pixels or a share of the screen
export const unclear: SnapPoint = 0.5;

export const wrong: DragMachine['held']['yield'] = () => ({
	// @ts-expect-error a held pointer that scrolls must not move the drawer
	state: { name: 'dragging', pointerId: 1 },
	effect: null
});
