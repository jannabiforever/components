/** The kinds an app picks from. `loading` is not one: it only comes from `promise`. */
export type ToastKind = 'default' | 'success' | 'info' | 'warning' | 'error';
export type ShownKind = ToastKind | 'loading';

/** Milliseconds on screen, or `'forever'` to stay until something closes it. */
export type Duration = number | 'forever';

/** How long each kind stays, unless the toast itself says. */
export type Durations = { readonly [Kind in ToastKind]: Duration };

/**
 * The keys that can lead to the toasts. Browsers and text fields leave these alone, and they are the
 * same on every keyboard layout.
 */
export type ToastHotkey = 'F2' | 'F8' | 'F9';

/** `polite` waits until the screen reader is done talking. `assertive` interrupts it. */
export const announceRules = {
	default: 'polite',
	success: 'polite',
	info: 'polite',
	warning: 'polite',
	error: 'assertive',
	loading: 'polite'
} as const satisfies Record<ShownKind, 'polite' | 'assertive'>;

/** What the timers of all toasts do while this is so. A stopped one goes on with the time it had left. */
export const timerRules = {
	pointerOver: 'stops',
	focusInside: 'stops',
	pageHidden: 'stops',
	dialogOpen: 'runs'
} as const;
export type TimerCondition = keyof typeof timerRules;

export function timersRun(now: Record<TimerCondition, boolean>) {
	const conditions = Object.keys(timerRules) as TimerCondition[];
	return !conditions.some((condition) => now[condition] && timerRules[condition] === 'stops');
}

/** `newest` focuses the newest toast. `back` returns to what had focus before the toasts did. */
export type FocusMove = 'newest' | 'neighbour' | 'back' | 'none';

/** Read as `keyRules[where focus is][key]`. */
export const keyRules = {
	outside: { hotkey: 'newest', Escape: 'none' },
	inside: { hotkey: 'back', Escape: 'back' }
} as const satisfies Record<string, Record<'hotkey' | 'Escape', FocusMove>>;

/** Where focus goes when the toast that has it closes, by what put the focus there. */
export const closeRules = {
	keyboard: 'neighbour',
	pointer: 'back'
} as const satisfies Record<string, FocusMove>;
