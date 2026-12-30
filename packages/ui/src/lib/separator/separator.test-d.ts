// Type tests. `pnpm check` fails if a wrong use below stops being an error.
import type { ComponentProps } from 'svelte';
import type { Separator } from './index.js';

type Props = ComponentProps<typeof Separator>;

export const plain: Props = {};
export const all: Props = { orientation: 'vertical', decorative: true, class: ['a', { b: true }], id: 'line' };
export const passedOn: Props = { orientation: undefined, decorative: undefined };

// @ts-expect-error not a direction
export const diagonal: Props = { orientation: 'diagonal' };
// @ts-expect-error decorative decides the role
export const role: Props = { role: 'presentation' };
// @ts-expect-error orientation is the only way to set the direction
export const twoDirections: Props = { orientation: 'vertical', 'aria-orientation': 'horizontal' };
// @ts-expect-error a name would undo decorative
export const namedDecoration: Props = { decorative: true, 'aria-label': 'Line' };
// @ts-expect-error a separator that takes focus is a resize handle
export const handle: Props = { tabindex: 0 };
