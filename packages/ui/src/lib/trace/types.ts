import type { CollapsibleCause } from '@jannabiforever/headless-ui/collapsible';
import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';

/**
 * Leave it out for work that is done. It is shown with colour and motion only, so say it in the
 * title too.
 *
 * - `running`: "Running pnpm build".
 * - `error`: "Failed to run pnpm lint".
 * - `pending`: not started yet, "Run pnpm test".
 */
export type TraceStatus = 'running' | 'error' | 'pending';

export interface TraceProps extends HTMLAttributes<HTMLDivElement> {
	/** `TraceLine`s and `TraceCollapsible`s. */
	children: Snippet;
}

/** The line is plain text. What wraps it decides its role. */
export interface TraceLineProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'role'> {
	status?: TraceStatus | undefined;
	/** A `TraceTitle`, with a `TraceIcon` before or after it and a `TraceDescription` if you like. */
	children: Snippet;
}

/** An icon is always hidden from assistive technology, so the props that would name it are left out. */
type SetByIcon = 'children' | 'role' | 'aria-hidden' | 'aria-label' | 'aria-labelledby';

export interface TraceIconProps extends Omit<HTMLAttributes<HTMLSpanElement>, SetByIcon> {
	/** Decoration only. */
	children: Snippet;
}

export interface TraceTitleProps extends HTMLAttributes<HTMLSpanElement> {
	/** Cut off at the end of the line if it is too long. */
	children: Snippet;
}

export interface TraceDescriptionProps extends HTMLAttributes<HTMLSpanElement> {
	/** Short text that is never cut off, such as a count or a duration. */
	children: Snippet;
}

export interface TraceCollapsibleProps extends HTMLAttributes<HTMLDivElement> {
	/** The `TraceLine` that opens and closes the detail. It is inside a button, so no links in it. */
	line: Snippet;
	/** The detail. It stays in the page while closed, so find in page and inner rows keep working. */
	children: Snippet;
	/** Closed unless you say otherwise. */
	open?: boolean | undefined;
	/** Runs when the user or the browser opened or closed it, not when the app sets `open`. */
	onopenchange?: ((open: boolean, cause: CollapsibleCause) => void) | undefined;
}
