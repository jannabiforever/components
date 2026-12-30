/**
 * The rules of a context menu: what asks for it, where it opens, and how long a finger has to stay.
 * What happens inside the open menu is up to `menu/menu-rules.ts`. `rules/context-menu.md` shows
 * the tables below, and is written by reading this file.
 */
import type { OpenOptions } from '../menu/index.js';

export type OpenedBy = 'pointer' | 'touch' | 'keyboard';

/** Where the menu opens, and the item it starts on. */
export const openingRules = {
	pointer: { at: 'point', highlight: 'none' },
	touch: { at: 'point', highlight: 'none' },
	/** Browsers disagree on the coordinates here, and some send 0, so they are not used. */
	keyboard: { at: 'focused-element', highlight: 'first' }
} as const satisfies Record<
	OpenedBy,
	{ at: 'point' | 'focused-element'; highlight: OpenOptions['highlight'] }
>;

export type ContextMenuCause = Pick<MouseEvent, 'button' | 'ctrlKey' | 'clientX' | 'clientY'> & {
	/** Missing where `contextmenu` is still a `MouseEvent`. */
	readonly pointerType?: string | undefined;
};

/** Browsers do not say what caused a `contextmenu` event, so this goes by what each cause leaves. */
export function openedBy(event: ContextMenuCause, touching: boolean): OpenedBy {
	if (touching || event.pointerType === 'touch') return 'touch';
	if (event.clientX === 0 && event.clientY === 0) return 'keyboard';
	// Control and a click is a right click on a Mac, with the left button.
	const byPointer = event.button === 2 || event.ctrlKey || event.pointerType === 'pen';
	return byPointer ? 'pointer' : 'keyboard';
}

/** How long a finger stays before it asks for the menu, in milliseconds. */
export const LONG_PRESS = 500;
/** How far it may move meanwhile, in pixels. Further is a scroll. */
export const LONG_PRESS_SLOP = 10;

/** `waiting`: a finger is down. `held`: the menu opened, and that finger is still down. */
export type TouchState = 'idle' | 'waiting' | 'held';
/** `stray`: the finger moved too far, or a second one came down. */
export type TouchSignal = 'down' | 'stray' | 'open' | 'up';

/** Every step of a touch. `null` is ignored. */
export const touchRules = {
	idle: { down: 'waiting', stray: null, open: null, up: null },
	waiting: { down: 'waiting', stray: 'idle', open: 'held', up: 'idle' },
	/** Lifting the finger neither closes the menu nor clicks what is under it. */
	held: { down: 'waiting', stray: null, open: null, up: 'idle' }
} as const satisfies Record<TouchState, Record<TouchSignal, TouchState | null>>;
