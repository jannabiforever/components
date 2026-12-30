/**
 * The rules of dragging a drawer. `DragRules` is the single source: `dragMachine` does not compile
 * if it breaks one. RULES.md in this folder shows the same rules, written by running the code.
 *
 * The browser does not say whether a finger wants to scroll or to drag, so `held` is the time before
 * that is known, and `ownerOf` in `gesture.ts` answers it once.
 */
type DragStates = {
	idle: { readonly name: 'idle' };
	/** Down, but not moved far enough to know whether the drawer or its content should follow. */
	held: { readonly name: 'held'; readonly pointerId: number };
	/** The drawer follows this pointer. */
	dragging: { readonly name: 'dragging'; readonly pointerId: number };
};

type DragSignals = {
	hold: { readonly type: 'hold'; readonly pointerId: number };
	/** The first real movement is for the drawer. */
	take: { readonly type: 'take' };
	/** The first real movement is for the content, such as scrolling it. */
	yield: { readonly type: 'yield' };
	move: { readonly type: 'move' };
	release: { readonly type: 'release' };
	cancel: { readonly type: 'cancel'; readonly cause: DragCancelCause };
};

/** What ended a hold early. The part before the colon is who did it. */
export type DragCancelCause = 'browser:pointercancel' | 'browser:lostpointercapture';

export type DragStateName = keyof DragStates;
export type DragSignalType = keyof DragSignals;
export type DragState<Name extends DragStateName = DragStateName> = DragStates[Name];
export type DragSignal<Type extends DragSignalType = DragSignalType> = DragSignals[Type];

/** What the drawer does: start following, follow, go to the nearest rest, or go back. */
export type DragEffect = 'start' | 'follow' | 'settle' | 'return';

type Go<To extends DragStateName, Effect extends DragEffect | null = null> = {
	to: To;
	effect: Effect;
};

/** Every transition. A signal that is not listed for a state is ignored in it. */
export type DragRules = {
	idle: {
		hold: Go<'held'>;
	};
	held: {
		take: Go<'dragging', 'start'>;
		yield: Go<'idle'>;
		release: Go<'idle'>;
		cancel: Go<'idle'>;
	};
	dragging: {
		move: Go<'dragging', 'follow'>;
		release: Go<'idle', 'settle'>;
		cancel: Go<'idle', 'return'>;
	};
};

type DragStep<To extends DragStateName, Effect extends DragEffect | null> = {
	readonly state: DragState<To>;
	readonly effect: Effect;
};

/** One entry for every state and signal. An ignored one is `null`, so it can do nothing. */
export type DragMachine = {
	readonly [Name in DragStateName]: {
		readonly [Type in DragSignalType]: Type extends keyof DragRules[Name]
			? DragRules[Name][Type] extends Go<infer To, infer Effect>
				? (state: DragState<Name>, signal: DragSignal<Type>) => DragStep<To, Effect>
				: never
			: null;
	};
};

export const dragMachine: DragMachine = {
	idle: {
		hold: (_, { pointerId }) => ({ state: { name: 'held', pointerId }, effect: null }),
		take: null,
		yield: null,
		move: null,
		release: null,
		cancel: null
	},
	held: {
		hold: null,
		take: ({ pointerId }) => ({ state: { name: 'dragging', pointerId }, effect: 'start' }),
		yield: () => ({ state: { name: 'idle' }, effect: null }),
		move: null,
		release: () => ({ state: { name: 'idle' }, effect: null }),
		cancel: () => ({ state: { name: 'idle' }, effect: null })
	},
	dragging: {
		hold: null,
		take: null,
		yield: null,
		move: (state) => ({ state, effect: 'follow' }),
		release: () => ({ state: { name: 'idle' }, effect: 'settle' }),
		cancel: () => ({ state: { name: 'idle' }, effect: 'return' })
	}
};

type AnyDragStep = DragStep<DragStateName, DragEffect | null>;

/** The step for a signal, or `undefined` if the state ignores it. */
export function nextDrag(state: DragState, signal: DragSignal): AnyDragStep | undefined {
	// TypeScript cannot follow that `state` and `signal` match the entry they were just used to look
	// up. This is the only cast.
	const transition = dragMachine[state.name][signal.type] as
		| ((state: DragState, signal: DragSignal) => AnyDragStep)
		| null;
	return transition?.(state, signal);
}
