/**
 * The rules of a press, as types. `PressRules` is the single source: `PressMachine` is derived
 * from it, so an implementation that breaks a rule does not compile.
 *
 * Types cannot control what the browser sends. The code that turns DOM events into signals must:
 * - drop signals from a pointer or key other than the one in the state
 * - send `virtualclick` only for a click that no pointer or key caused
 * - send `cancel` when the window loses focus or the element is disabled or removed
 */
import type { Press, PressEnd, PressStart } from './actions.js';

type PointerInput = 'mouse' | 'pen' | 'touch';

/** Each state holds only what is known in it, so `idle` has no pointer or target to read. */
type PressStates<Target extends Element> = {
	idle: { readonly name: 'idle' };
	pointerinside: PointerHeld<Target> & { readonly name: 'pointerinside' };
	/** Held, but moved off the element. Only a pointer can get here. */
	pointeroutside: PointerHeld<Target> & { readonly name: 'pointeroutside' };
	keyheld: {
		readonly name: 'keyheld';
		readonly key: string;
		readonly currentTarget: Target;
	};
};

type PointerHeld<Target extends Element> = {
	readonly input: PointerInput;
	readonly pointerId: number;
	readonly currentTarget: Target;
};

type PressSignals<Target extends Element> = {
	pointerdown: PointerSignal & { readonly type: 'pointerdown'; readonly currentTarget: Target };
	pointerleave: PointerSignal & { readonly type: 'pointerleave' };
	pointerenter: PointerSignal & { readonly type: 'pointerenter' };
	pointerup: PointerSignal & { readonly type: 'pointerup' };
	keydown: {
		readonly type: 'keydown';
		readonly event: KeyboardEvent;
		readonly currentTarget: Target;
	};
	keyup: { readonly type: 'keyup'; readonly event: KeyboardEvent };
	virtualclick: {
		readonly type: 'virtualclick';
		readonly event: MouseEvent;
		readonly currentTarget: Target;
	};
	cancel: { readonly type: 'cancel'; readonly event: Event | undefined };
};

type PointerSignal = { readonly input: PointerInput; readonly event: PointerEvent };

export type PressStateName = keyof PressStates<Element>;
export type PressSignalType = keyof PressSignals<Element>;

export type PressState<
	Target extends Element = Element,
	Name extends PressStateName = PressStateName
> = PressStates<Target>[Name];

export type PressSignal<
	Target extends Element = Element,
	Type extends PressSignalType = PressSignalType
> = PressSignals<Target>[Type];

type Input = PointerInput | 'keyboard' | 'virtual';
type Started<By extends Input> = { do: 'start'; by: By };
type Completed<By extends Input> = { do: 'complete'; by: By };
type Abandoned<By extends Input> = { do: 'abandon'; by: By };
type Pressed<By extends Input> = { do: 'press'; by: By };

type Go<To extends PressStateName, Effects extends readonly unknown[] = []> = {
	to: To;
	effects: Effects;
};

/** Every transition. A signal that is not listed for a state is ignored in it. */
export type PressRules = {
	idle: {
		pointerdown: Go<'pointerinside', [Started<PointerInput>]>;
		keydown: Go<'keyheld', [Started<'keyboard'>]>;
		virtualclick: Go<'idle', [Started<'virtual'>, Completed<'virtual'>, Pressed<'virtual'>]>;
	};
	pointerinside: {
		pointerleave: Go<'pointeroutside'>;
		pointerup: Go<'idle', [Completed<PointerInput>, Pressed<PointerInput>]>;
		cancel: Go<'idle', [Abandoned<PointerInput>]>;
	};
	pointeroutside: {
		pointerenter: Go<'pointerinside'>;
		pointerup: Go<'idle', [Abandoned<PointerInput>]>;
		cancel: Go<'idle', [Abandoned<PointerInput>]>;
	};
	keyheld: {
		keyup: Go<'idle', [Completed<'keyboard'>, Pressed<'keyboard'>]>;
		cancel: Go<'idle', [Abandoned<'keyboard'>]>;
	};
};

type ActionFor<Effect, Target extends Element> =
	Effect extends Started<infer By>
		? PressStart<Target> & { readonly input: By }
		: Effect extends Completed<infer By>
			? PressEnd<Target> & { readonly completed: true; readonly input: By }
			: Effect extends Abandoned<infer By>
				? PressEnd<Target> & { readonly completed: false; readonly input: By }
				: Effect extends Pressed<infer By>
					? Press<Target> & { readonly input: By }
					: never;

/** The next state, and the actions to run once it is stored. */
export type PressStep<
	Target extends Element,
	To extends PressStateName,
	Effects extends readonly unknown[]
> = {
	readonly state: PressState<Target, To>;
	readonly actions: { readonly [I in keyof Effects]: ActionFor<Effects[I], Target> };
};

/**
 * One entry for every state and signal. A listed transition is a synchronous function that returns
 * exactly the state and actions in `PressRules`. An ignored one is `null`, so it can do nothing.
 */
export type PressMachine<Target extends Element = Element> = {
	readonly [Name in PressStateName]: {
		readonly [Type in PressSignalType]: Type extends keyof PressRules[Name]
			? PressRules[Name][Type] extends Go<infer To, infer Effects>
				? (
						state: PressState<Target, Name>,
						signal: PressSignal<Target, Type>
					) => PressStep<Target, To, Effects>
				: never
			: null;
	};
};
