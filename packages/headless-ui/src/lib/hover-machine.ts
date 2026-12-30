/**
 * The rules of a hover. `HoverRules` is the single source: `HoverMachine` is derived from it.
 *
 * Touch has no hover, so `HoverInput` leaves it out and no signal can carry it. The code that turns
 * DOM events into signals must drop what `NotAHover` lists.
 */
import type { HoverEnd, HoverInput, HoverStart } from './actions.js';
import { next, type Go, type Machine, type Step } from './machine.js';

/** Each state holds only what is known in it. */
type HoverStates<Target extends Element> = {
	idle: { readonly name: 'idle' };
	hovered: {
		readonly name: 'hovered';
		readonly input: HoverInput;
		readonly currentTarget: Target;
	};
};

type HoverSignals<Target extends Element> = {
	enter: {
		readonly type: 'enter';
		readonly cause: EnterCause;
		readonly input: HoverInput;
		readonly event: PointerEvent;
		readonly currentTarget: Target;
	};
	leave: {
		readonly type: 'leave';
		readonly cause: LeaveCause;
		readonly event: PointerEvent;
	};
	cancel: { readonly type: 'cancel'; readonly cause: 'app:disabled-or-removed' };
};

/** How we learned that the pointer is on the element. The part before the colon is who noticed. */
export type EnterCause = 'browser:pointerenter' | 'hover:pointermove';

/** How we learned that the pointer is no longer on the element. */
export type LeaveCause = 'browser:pointerleave' | 'hover:pointerover-elsewhere';

/** Pointer events on the element that are not a hover. */
export type NotAHover = 'input:touch' | 'browser:mouse-after-touch';

type HoverActions<Target extends Element> = {
	hoverstart: HoverStart<Target>;
	hoverend: HoverEnd<Target>;
};

export type HoverStateName = keyof HoverStates<Element>;
export type HoverSignalType = keyof HoverSignals<Element>;

export type HoverState<
	Target extends Element = Element,
	Name extends HoverStateName = HoverStateName
> = HoverStates<Target>[Name];

export type HoverSignal<
	Target extends Element = Element,
	Type extends HoverSignalType = HoverSignalType
> = HoverSignals<Target>[Type];

/** Every transition. A signal that is not listed for a state is ignored in it. */
export type HoverRules = {
	idle: {
		enter: Go<'hovered', ['hoverstart']>;
	};
	hovered: {
		leave: Go<'idle', ['hoverend']>;
		cancel: Go<'idle', ['hoverend']>;
	};
};

export type HoverMachine<Target extends Element = Element> = Machine<
	HoverStates<Target>,
	HoverSignals<Target>,
	HoverActions<Target>,
	HoverRules
>;

export function createHoverMachine<Target extends Element>(): HoverMachine<Target> {
	return {
		idle: {
			enter: (_, { input, event, currentTarget }) => ({
				state: { name: 'hovered', input, currentTarget },
				actions: [{ type: 'hoverstart', input, event, currentTarget }]
			}),
			leave: null,
			cancel: null
		},
		hovered: {
			enter: null,
			leave: ({ input, currentTarget }, { event }) => ({
				state: { name: 'idle' },
				actions: [{ type: 'hoverend', input, event, currentTarget }]
			}),
			cancel: ({ input, currentTarget }) => ({
				state: { name: 'idle' },
				actions: [{ type: 'hoverend', input, event: undefined, currentTarget }]
			})
		}
	};
}

/** The step for a signal, or `undefined` if the state ignores it. */
export function nextHover<Target extends Element>(
	machine: HoverMachine<Target>,
	state: HoverState<Target>,
	signal: HoverSignal<Target>
): Step<HoverState<Target>, HoverStart<Target> | HoverEnd<Target>> | undefined {
	return next(machine, state, signal);
}
