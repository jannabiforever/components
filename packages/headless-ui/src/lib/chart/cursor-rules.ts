/**
 * Which point of a chart is active, and who made it so. The rules are the table below;
 * `rules/chart.md` is written from it.
 */
export type CursorState =
	/** `last` is where the arrow keys start again. */
	| { readonly status: 'idle'; readonly last: number | null }
	| { readonly status: 'pointer'; readonly index: number }
	| { readonly status: 'keyboard'; readonly index: number };

export type CursorStatus = CursorState['status'];

export type CursorStep = 'previous' | 'next' | 'first' | 'last';

export type CursorEvent =
	/** The mouse, pen or finger is over a point. */
	| { readonly type: 'point'; readonly index: number }
	/** The mouse or pen left the points, or something outside the chart was pressed. */
	| { readonly type: 'leave' }
	| { readonly type: 'focus' }
	| { readonly type: 'step'; readonly step: CursorStep }
	/** Escape. */
	| { readonly type: 'dismiss' }
	| { readonly type: 'blur' };

export type CursorEventType = CursorEvent['type'];

/**
 * - `stay`: nothing changes.
 * - `follow`: the point under the pointer becomes active.
 * - `resume`: the last active point, or the first one, becomes active.
 * - `move`: Home and End go to the ends, and the arrow keys to the point beside the active one.
 *   With no active point, the arrow keys `resume`.
 * - `clear`: no point is active.
 */
export type CursorEffect = 'stay' | 'follow' | 'resume' | 'move' | 'clear';

export const cursorRules = {
	idle: {
		point: 'follow',
		leave: 'stay',
		focus: 'resume',
		step: 'move',
		dismiss: 'stay',
		blur: 'stay'
	},
	pointer: {
		point: 'follow',
		leave: 'clear',
		// A press also moves focus here. The point under the pointer stays.
		focus: 'stay',
		step: 'move',
		dismiss: 'clear',
		blur: 'clear'
	},
	keyboard: {
		point: 'follow',
		// The pointer passing by does not take away what the keyboard is reading.
		leave: 'stay',
		focus: 'stay',
		step: 'move',
		dismiss: 'clear',
		blur: 'clear'
	}
} as const satisfies Record<CursorStatus, Record<CursorEventType, CursorEffect>>;

export const idleCursor: CursorState = { status: 'idle', last: null };

const lastOf = (state: CursorState) => (state.status === 'idle' ? state.last : state.index);

function step(index: number, by: CursorStep, count: number): number {
	switch (by) {
		case 'previous':
			return Math.max(0, index - 1);
		case 'next':
			return Math.min(count - 1, index + 1);
		case 'first':
			return 0;
		case 'last':
			return count - 1;
	}
}

export function nextCursor(before: CursorState, event: CursorEvent, count: number): CursorState {
	// A point that the data no longer has cannot be active.
	const state: CursorState =
		before.status !== 'idle' && before.index >= count ? { status: 'idle', last: before.index } : before;
	const effect: CursorEffect = cursorRules[state.status][event.type];
	if (effect === 'stay') return state;
	if (effect === 'clear' || count === 0) return { status: 'idle', last: lastOf(state) };
	if (effect === 'follow' && event.type === 'point') return { status: 'pointer', index: event.index };
	// The data may have become shorter since.
	const from = Math.min(count - 1, lastOf(state) ?? 0);
	const moves =
		event.type === 'step' && (state.status !== 'idle' || event.step === 'first' || event.step === 'last');
	return { status: 'keyboard', index: moves ? step(from, event.step, count) : from };
}

/** Which way the points run on screen. It decides which arrow keys move between them. */
export type CursorAxis = 'horizontal' | 'vertical' | 'circular';

/**
 * Left and right mean the same in both reading directions, because a chart is drawn left to right
 * in both. Arrow keys that are not listed keep scrolling the page.
 */
export const cursorKeys = {
	horizontal: { ArrowLeft: 'previous', ArrowRight: 'next', Home: 'first', End: 'last' },
	vertical: { ArrowUp: 'previous', ArrowDown: 'next', Home: 'first', End: 'last' },
	circular: {
		ArrowLeft: 'previous',
		ArrowUp: 'previous',
		ArrowRight: 'next',
		ArrowDown: 'next',
		Home: 'first',
		End: 'last'
	}
} as const satisfies Record<CursorAxis, Readonly<Record<string, CursorStep>>>;

export function stepForKey(axis: CursorAxis, key: string): CursorStep | undefined {
	const keys: Readonly<Record<string, CursorStep>> = cursorKeys[axis];
	return Object.hasOwn(keys, key) ? keys[key] : undefined;
}

/**
 * What Escape does while a point is active.
 * - `cursor`: it only clears the point. A dialog around the chart needs a second Escape.
 * - `cursor-and-outside`: it clears the point, and whatever is around the chart sees it too.
 */
export type ChartEscape = 'cursor' | 'cursor-and-outside';
