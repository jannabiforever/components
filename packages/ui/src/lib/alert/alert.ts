import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';

export type AlertVariant = 'default' | 'destructive';

/**
 * What a screen reader does when the alert's text appears or changes.
 *
 * - `assertive`: interrupts what is being read. For errors that need attention now.
 * - `polite`: waits for a pause. For results and progress.
 * - `off`: says nothing; the text is read only when the user reaches it. For callouts
 *   that are part of the page.
 *
 * Browsers report changes, so an alert already in the page when it loads is
 * usually not announced, whichever value is set. `polite` is also often missed when the
 * alert is inserted together with its text; keep the alert mounted and change the text.
 */
export type AlertAnnounce = 'assertive' | 'polite' | 'off';

/** The ARIA role that each choice stands for. */
export const alertRoles = {
	assertive: 'alert',
	polite: 'status',
	off: undefined
} as const satisfies Record<AlertAnnounce, 'alert' | 'status' | undefined>;

/** Attributes that `announce` decides, so they can't be set to something that contradicts it. */
type LiveRegionAttribute = 'role' | 'aria-live' | 'aria-atomic' | 'aria-relevant';

export interface AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, LiveRegionAttribute> {
	/** Required: the browser's announcement is a choice the app states, not a side effect. */
	announce: AlertAnnounce;
	variant?: AlertVariant | undefined;
	/** Decorative, hidden from screen readers. Say what matters in the text. */
	icon?: Snippet | undefined;
	/** A button or link at the end of the alert. Not part of the announcement. */
	action?: Snippet | undefined;
	children: Snippet;
}

export interface AlertTitleProps extends HTMLAttributes<HTMLDivElement> {
	children: Snippet;
}

export interface AlertDescriptionProps extends HTMLAttributes<HTMLDivElement> {
	children: Snippet;
}
