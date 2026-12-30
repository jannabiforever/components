/**
 * The rules of a collapsible: what opens and closes it. `collapsibleRules` is what runs. RULES.md
 * in this folder is written by running it.
 */

export type CollapsibleState = 'closed' | 'open';

/** Why it opened or closed. The part before the colon is who did it. */
export type CollapsibleCause =
	| 'user:press'
	/** The browser is about to show text in the closed content, for find in page or a link to it. */
	| 'browser:reveal';

/** The state after each signal. `null` means the signal does nothing. */
export type CollapsibleRules = {
	closed: { 'user:press': 'open'; 'browser:reveal': 'open' };
	open: { 'user:press': 'closed'; 'browser:reveal': null };
};

export const collapsibleRules: CollapsibleRules = {
	closed: { 'user:press': 'open', 'browser:reveal': 'open' },
	open: { 'user:press': 'closed', 'browser:reveal': null }
};

/** The state after the signal, or `null` if it is ignored. */
export function nextCollapsible(
	state: CollapsibleState,
	cause: CollapsibleCause,
	disabled: boolean
): CollapsibleState | null {
	return disabled ? null : collapsibleRules[state][cause];
}
