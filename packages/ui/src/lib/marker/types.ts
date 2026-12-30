import type { Snippet } from 'svelte';
import type { HTMLAnchorAttributes, HTMLAttributes, HTMLButtonAttributes } from 'svelte/elements';

/**
 * - `default`: a plain row.
 * - `border`: a row with a line under it.
 * - `separator`: a centred label with a line on each side.
 */
export type MarkerVariant = 'default' | 'border' | 'separator';

/**
 * - `status`: read out when its text changes, for work in progress.
 * - `alert`: read out at once, for something that went wrong.
 * - `note`: a side note, never read out by itself.
 *
 * `separator` is left out, because assistive technology ignores the text inside one.
 */
export type MarkerRole = 'status' | 'alert' | 'note';

interface MarkerLook {
	/** Defaults to `default`. */
	variant?: MarkerVariant | undefined;
	/** A `MarkerContent`, with a `MarkerIcon` before or after it if you like. */
	children: Snippet;
}

export interface MarkerProps
	extends MarkerLook, Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'role'> {
	/** Without a role, the marker is plain text to assistive technology. */
	role?: MarkerRole | undefined;
}

export interface MarkerLinkProps
	extends MarkerLook, Omit<HTMLAnchorAttributes, 'children' | 'role'> {
	/** Required: without it the browser does not make the element a link. */
	href: string;
}

export interface MarkerButtonProps
	extends MarkerLook, Omit<HTMLButtonAttributes, 'children' | 'role'> {}

/** An icon is always hidden from assistive technology, so the props that would name it are left out. */
type SetByIcon = 'children' | 'role' | 'aria-hidden' | 'aria-label' | 'aria-labelledby';

export interface MarkerIconProps extends Omit<HTMLAttributes<HTMLSpanElement>, SetByIcon> {
	/** Decoration only. For a marker that shows just an icon, put its text in `VisuallyHidden`. */
	children: Snippet;
}

export interface MarkerContentProps extends HTMLAttributes<HTMLSpanElement> {
	children: Snippet;
}

/** Internal: the look shared by Marker, MarkerLink and MarkerButton. */
export type MarkerFrameProps =
	| ({ tag: 'div' } & MarkerProps)
	| ({ tag: 'a' } & MarkerLinkProps)
	| ({ tag: 'button' } & MarkerButtonProps);
