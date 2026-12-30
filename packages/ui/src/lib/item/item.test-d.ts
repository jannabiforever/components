// Type tests. `pnpm check` fails if a wrong use below stops being an error.
import type { Snippet } from 'svelte';
import type { ItemGroupProps, ItemLinkProps, ItemMediaProps, ItemProps, ItemSeparatorProps } from './index.js';

declare const children: Snippet;

({ variant: 'outline', size: 'xs', class: ['a', { b: true }], children }) satisfies ItemProps;
({ href: '/', target: '_blank', variant: 'muted', children }) satisfies ItemLinkProps;
({ class: 'line' }) satisfies ItemSeparatorProps;

// @ts-expect-error not a variant
({ variant: 'ghost', children }) satisfies ItemProps;
// @ts-expect-error not a size
({ size: 'lg', children }) satisfies ItemProps;
// @ts-expect-error a link is an ItemLink
({ href: '/', children }) satisfies ItemProps;
// @ts-expect-error without `href` it would not be a link
({ children }) satisfies ItemLinkProps;
// @ts-expect-error it navigates, so screen readers should call it a link
({ href: '/', role: 'listitem', children }) satisfies ItemLinkProps;
// @ts-expect-error an avatar uses the default variant
({ variant: 'avatar', children }) satisfies ItemMediaProps;
// @ts-expect-error another role would break the list
({ role: 'group', children }) satisfies ItemGroupProps;
// @ts-expect-error a line has no content
({ children }) satisfies ItemSeparatorProps;
