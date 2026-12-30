import type { Snippet } from 'svelte';
import type { HTMLAnchorAttributes, HTMLAttributes } from 'svelte/elements';

export type BadgeVariant = 'default' | 'secondary' | 'destructive' | 'outline' | 'ghost';

/** `link` looks like a link, so only a badge that is one can use it. */
export type BadgeLinkVariant = BadgeVariant | 'link';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
	/** Defaults to `default`. */
	variant?: BadgeVariant | undefined;
	children: Snippet;
}

export interface BadgeLinkProps extends HTMLAnchorAttributes {
	/** Required: without it the browser does not make the element a link. */
	href: string;
	/** Defaults to `default`. */
	variant?: BadgeLinkVariant | undefined;
	children: Snippet;
}

/** Internal: the look shared by Badge and BadgeLink. */
export type BadgeFrameProps =
	| ({ tag: 'span' } & BadgeProps)
	| ({ tag: 'a' } & BadgeLinkProps);
