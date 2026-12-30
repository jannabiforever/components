import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';

/** `outline` draws a dashed border, `muted` fills the background. */
export type EmptyVariant = 'default' | 'outline' | 'muted';

/** `icon` puts a small icon on a tinted square. `default` shows its content as it is, such as an avatar. */
export type EmptyMediaVariant = 'default' | 'icon';

export type EmptyTitleLevel = 1 | 2 | 3 | 4 | 5 | 6;

/**
 * Screen readers do not announce it when it appears. If it replaces results while the user
 * is typing, announce that from a live region that is already on the page.
 */
export interface EmptyProps extends HTMLAttributes<HTMLDivElement> {
	variant?: EmptyVariant | undefined;
	children: Snippet;
}

export interface EmptyHeaderProps extends HTMLAttributes<HTMLDivElement> {
	children: Snippet;
}

export interface EmptyMediaProps extends HTMLAttributes<HTMLDivElement> {
	variant?: EmptyMediaVariant | undefined;
	children: Snippet;
}

export interface EmptyTitleProps extends HTMLAttributes<HTMLElement> {
	/**
	 * Makes the title a heading, `h1` to `h6`, so it is in the page outline.
	 * Without it the title is plain text. The look is the same.
	 */
	level?: EmptyTitleLevel | undefined;
	children: Snippet;
}

export interface EmptyDescriptionProps extends HTMLAttributes<HTMLDivElement> {
	children: Snippet;
}

export interface EmptyContentProps extends HTMLAttributes<HTMLDivElement> {
	/** What the user can do next: buttons, a link or an input. */
	children: Snippet;
}
