// Type tests. `pnpm check` fails if a wrong use below stops being an error.
import type { ComponentProps, Snippet } from 'svelte';
import type { Skeleton } from './index.js';

type Props = ComponentProps<typeof Skeleton>;

export const sized: Props = { style: 'height: 1rem', class: ['a', { b: true }], id: 'line' };

declare const children: Snippet;
// @ts-expect-error content would be hidden from screen readers
export const content: Props = { children };
// @ts-expect-error it is always hidden
export const shown: Props = { 'aria-hidden': false };
// @ts-expect-error a name is never read: put it on the region that loads
export const named: Props = { 'aria-label': 'Loading' };
// @ts-expect-error the status belongs on the region that loads
export const status: Props = { role: 'status' };
// @ts-expect-error a hidden element must not take focus
export const focusable: Props = { tabindex: 0 };
