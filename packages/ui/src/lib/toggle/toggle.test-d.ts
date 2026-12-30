// Type tests. `pnpm check` fails if a wrong use below stops being an error.
import type { Snippet } from 'svelte';
import type { IconToggleProps, ToggleProps } from './index.js';

declare const children: Snippet;

({ children }) satisfies ToggleProps;
({ on: true, variant: 'outline', size: 'lg', children }) satisfies ToggleProps;
({ label: 'Bold', on: true, children }) satisfies IconToggleProps;

// @ts-expect-error an empty toggle says nothing
({}) satisfies ToggleProps;
// @ts-expect-error not a variant
({ variant: 'ghost', children }) satisfies ToggleProps;
// @ts-expect-error `on` sets this
({ 'aria-pressed': true, children }) satisfies ToggleProps;

// @ts-expect-error an icon alone needs a label
({ children }) satisfies IconToggleProps;
// @ts-expect-error `label` sets this
({ label: 'Bold', 'aria-label': 'Bold', children }) satisfies IconToggleProps;
