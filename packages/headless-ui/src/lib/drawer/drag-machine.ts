/**
 * The rules of dragging a drawer. `DragRules` is the single source: `dragMachine` does not compile
 * if it breaks one. RULES.md in this folder shows the same rules, written by running the code.
 *
 * The browser does not say whether a finger wants to scroll or to drag, so `held` is the time before
 * that is known, and `ownerOf` in `gesture.ts` answers it once.
 */
import { next, type Go, type Machine, type Step } from '../machine.js';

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
type DragActions = {
	start: { readonly type: 'start' };
	follow: { readonly type: 'follow' };
	settle: { readonly type: 'settle' };
	return: { readonly type: 'return' };
};
export type DragActionType = keyof DragActions;

/** Every transition. A signal that is not listed for a state is ignored in it. */
export type DragRules = {
	idle: {
		hold: Go<'held'>;
	};
	held: {
		take: Go<'dragging', ['start']>;
		yield: Go<'idle'>;
		release: Go<'idle'>;
		cancel: Go<'idle'>;
	};
	dragging: {
		move: Go<'dragging', ['follow']>;
		release: Go<'idle', ['settle']>;
		cancel: Go<'idle', ['return']>;
	};
};

export type DragMachine = Machine<DragStates, DragSignals, DragActions, DragRules>;

export const dragMachine: DragMachine = {
	idle: {
		hold: (_, { pointerId }) => ({ state: { name: 'held', pointerId }, actions: [] }),
		take: null,
		yield: null,
		move: null,
		release: null,
		cancel: null
	},
	held: {
		hold: null,
		take: ({ pointerId }) => ({ state: { name: 'dragging', pointerId }, actions: [{ type: 'start' }] }),
		yield: () => ({ state: { name: 'idle' }, actions: [] }),
		move: null,
		release: () => ({ state: { name: 'idle' }, actions: [] }),
		cancel: () => ({ state: { name: 'idle' }, actions: [] })
	},
	dragging: {
		hold: null,
		take: null,
		yield: null,
		move: (state) => ({ state, actions: [{ type: 'follow' }] }),
		release: () => ({ state: { name: 'idle' }, actions: [{ type: 'settle' }] }),
		cancel: () => ({ state: { name: 'idle' }, actions: [{ type: 'return' }] })
	}
};

/** The step for a signal, or `undefined` if the state ignores it. */
export function nextDrag(
	state: DragState,
	signal: DragSignal
): Step<DragState, DragActions[DragActionType]> | undefined {
	return next(dragMachine, state, signal);
}
