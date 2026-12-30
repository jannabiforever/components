// Type tests. `pnpm check` fails if a wrong use below stops being an error.
import type { ComponentProps, Snippet } from 'svelte';
import type { Kbd, KbdGroup } from './index.js';

declare const children: Snippet;

export const key: ComponentProps<typeof Kbd> = { children, class: ['a', { b: true }], title: 'Control' };
export const group: ComponentProps<typeof KbdGroup> = { children, id: 'save' };

// @ts-expect-error a key needs a label
export const emptyKey: ComponentProps<typeof Kbd> = {};
// @ts-expect-error a group needs keys
export const emptyGroup: ComponentProps<typeof KbdGroup> = {};
// @ts-expect-error href is not an attribute of <kbd>
export const link: ComponentProps<typeof Kbd> = { children, href: '/' };
