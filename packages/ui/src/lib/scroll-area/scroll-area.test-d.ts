// Type tests. `pnpm check` fails if a wrong use below stops being an error.
import type { ComponentProps, Snippet } from 'svelte';
import type { ScrollArea } from './index.js';

type Props = ComponentProps<typeof ScrollArea>;
declare const children: Snippet;

export const label: Props = { children, 'aria-label': 'Tags' };
export const all: Props = {
	children,
	'aria-labelledby': 'tags-title',
	orientation: 'both',
	bars: 'hover',
	class: ['a', { b: true }],
	dir: 'rtl',
	// The union of names keeps the event type.
	onscroll: (event) => event.currentTarget.scrollTop
};

// @ts-expect-error a tab stop needs a name
export const nameless: Props = { children };
// @ts-expect-error the name comes from one place
export const twoNames: Props = { children, 'aria-label': 'Tags', 'aria-labelledby': 'tags-title' };
// @ts-expect-error an area needs content
export const empty: Props = { 'aria-label': 'Tags' };
// @ts-expect-error not a direction
export const diagonal: Props = { children, 'aria-label': 'Tags', orientation: 'diagonal' };
// @ts-expect-error not a choice of bars
export const never: Props = { children, 'aria-label': 'Tags', bars: 'never' };
// @ts-expect-error the component decides when it is a tab stop
export const tabStop: Props = { children, 'aria-label': 'Tags', tabindex: 0 };
