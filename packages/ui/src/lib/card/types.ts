import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';

export type CardSize = 'default' | 'sm';

/**
 * The title's place in the page outline: `2` renders an `h2`.
 * `none` renders a `div`, which screen readers do not list as a heading.
 */
export type CardTitleLevel = 1 | 2 | 3 | 4 | 5 | 6 | 'none';

/** An `img` that is the card's first or last direct child fills the card's width, up to its edge. */
export interface CardProps extends HTMLAttributes<HTMLDivElement> {
	/** `sm` has tighter spacing and a smaller title. */
	size?: CardSize | undefined;
	children: Snippet;
}

export interface CardHeaderProps extends HTMLAttributes<HTMLDivElement> {
	/** Draws a line below the header. */
	divided?: boolean | undefined;
	children: Snippet;
}

export interface CardTitleProps extends HTMLAttributes<HTMLElement> {
	/** Required: only the page knows which level fits, so the app states it. */
	level: CardTitleLevel;
	children: Snippet;
}

export interface CardDescriptionProps extends HTMLAttributes<HTMLDivElement> {
	children: Snippet;
}

/** Goes directly inside `CardHeader`, which puts it at the end of the title's row. */
export interface CardActionProps extends HTMLAttributes<HTMLDivElement> {
	children: Snippet;
}

export interface CardContentProps extends HTMLAttributes<HTMLDivElement> {
	/** Removes the side padding, for content that reaches the card's edges, such as a list or table. */
	flush?: boolean | undefined;
	children: Snippet;
}

export interface CardFooterProps extends HTMLAttributes<HTMLDivElement> {
	/** Draws a line above the footer. */
	divided?: boolean | undefined;
	children: Snippet;
}
