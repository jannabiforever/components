// Type tests. `pnpm run check` fails if a wrong use below stops being an error.
import type { Snippet } from 'svelte';
import type { ButtonProps, IconButtonProps, LinkButtonProps } from './index.js';

declare const children: Snippet;

({ children }) satisfies ButtonProps;
({
	variant: 'outline',
	size: 'sm',
	type: 'submit',
	onpress: ({ currentTarget }) => currentTarget.form?.reset(),
	children
}) satisfies ButtonProps;
({ label: 'Close', variant: 'ghost', children }) satisfies IconButtonProps;
({ href: '/', target: '_blank', variant: 'link', children }) satisfies LinkButtonProps;

// @ts-expect-error an empty button says nothing
({}) satisfies ButtonProps;
// @ts-expect-error not a variant
({ variant: 'primary', children }) satisfies ButtonProps;
// @ts-expect-error a square button is an IconButton, which asks for a label
({ size: 'icon', children }) satisfies ButtonProps;
// @ts-expect-error a link is a LinkButton
({ href: '/', children }) satisfies ButtonProps;

// @ts-expect-error an icon alone needs a label
({ children }) satisfies IconButtonProps;
// @ts-expect-error `label` sets this
({ label: 'Close', 'aria-label': 'Close', children }) satisfies IconButtonProps;
// @ts-expect-error there is no text to underline
({ label: 'Close', variant: 'link', children }) satisfies IconButtonProps;

// @ts-expect-error without `href` it would not be a link
({ children }) satisfies LinkButtonProps;
// @ts-expect-error a link cannot be disabled
({ href: '/', disabled: true, children }) satisfies LinkButtonProps;
// @ts-expect-error it navigates, so screen readers should call it a link
({ href: '/', role: 'button', children }) satisfies LinkButtonProps;
