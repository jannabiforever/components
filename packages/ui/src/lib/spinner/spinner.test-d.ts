// Type tests. `pnpm check` fails if a wrong use below stops being an error.
import type { ComponentProps } from 'svelte';
import type { Spinner } from './index.js';

type Props = ComponentProps<typeof Spinner>;

export const named: Props = { label: 'Loading', class: ['a', { b: true }], id: 'loading' };
export const besideText: Props = { label: null };

// @ts-expect-error say what is loading, or null
export const unstated: Props = {};
// @ts-expect-error a label that may be missing is not a decision to hide the spinner
export const maybe: Props = { label: undefined };
// @ts-expect-error label is the only way to name it
export const twoNames: Props = { label: null, 'aria-label': 'Loading' };
// @ts-expect-error label decides the role
export const otherRole: Props = { label: 'Loading', role: 'img' };
