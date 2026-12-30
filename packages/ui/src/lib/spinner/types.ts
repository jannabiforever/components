import type { HTMLAttributes } from 'svelte/elements';

/** `label` is the only way to name a spinner, so the props that would override it are left out. */
type SetByLabel = 'children' | 'role' | 'aria-hidden' | 'aria-label' | 'aria-labelledby' | 'aria-live';

export interface SpinnerProps extends Omit<HTMLAttributes<HTMLSpanElement>, SetByLabel> {
	/**
	 * What is loading, read by assistive technology as a status message.
	 * Pass `null` when nearby text already says it: the spinner is then hidden from assistive technology.
	 */
	label: string | null;
}
