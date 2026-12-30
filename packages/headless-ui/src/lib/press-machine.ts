/**
 * The rules of a press. `PressRules` is the single source: `PressMachine` is derived from it, so
 * an implementation that breaks a rule does not compile.
 *
 * Types cannot control what the browser sends. The code that turns DOM events into signals must:
 * - drop signals from a pointer or key other than the one in the state
 * - send `click` for every click on the element, since only a click completes a press
 * - send `cancel` when the window loses focus, the element is disabled or removed, or no click
 *   follows a release
 */
import type { Press, PressEnd, PressStart } from './actions.js';

type PointerInput = 'mouse' | 'pen' | 'touch';
type HeldInput = PointerInput | 'keyboard';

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
	/** Let go on the element. The browser decides whether a click follows. */
	released: {
		readonly name: 'released';
		readonly input: HeldInput;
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
	click: {
		readonly type: 'click';
		readonly cause: ClickCause;
		readonly event: MouseEvent;
		readonly currentTarget: Target;
	};
	cancel: {
		readonly type: 'cancel';
		readonly cause: CancelCause;
		readonly event: Event | undefined;
	};
};

/**
 * Who made the click: the browser, or `press` where the browser makes none. A click made by calling
 * `click()` elsewhere looks like the browser's.
 */
export type ClickCause = 'browser:click' | 'press:key' | 'press:touch';

/** What ended the hold early. The part before the colon is who did it. */
export type CancelCause =
	| 'browser:pointercancel'
	| 'browser:contextmenu'
	| 'browser:dragstart'
	| 'browser:blur'
	| 'browser:no-keyup'
	| 'browser:no-click'
	| 'app:disabled-or-removed';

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

type Input = HeldInput | 'virtual';
type Started<By extends Input> = { do: 'start'; by: By };
type Completed<By extends Input> = { do: 'complete'; by: By };
type Abandoned<By extends Input> = { do: 'abandon'; by: By };
type Pressed<By extends Input> = { do: 'press'; by: By };

type Go<To extends PressStateName, Effects extends readonly unknown[] = []> = {
	to: To;
	effects: Effects;
};

type VirtualPress = [Started<'virtual'>, Completed<'virtual'>, Pressed<'virtual'>];

/** Every transition. A signal that is not listed for a state is ignored in it. */
export type PressRules = {
	idle: {
		pointerdown: Go<'pointerinside', [Started<PointerInput>]>;
		keydown: Go<'keyheld', [Started<'keyboard'>]>;
		click: Go<'idle', VirtualPress>;
	};
	pointerinside: {
		pointerleave: Go<'pointeroutside'>;
		pointerup: Go<'released'>;
		/** Enter or `click()` during the hold. The pointer's own click can only come after it. */
		click: Go<'idle', [Abandoned<PointerInput>, ...VirtualPress]>;
		cancel: Go<'idle', [Abandoned<PointerInput>]>;
	};
	pointeroutside: {
		pointerenter: Go<'pointerinside'>;
		pointerup: Go<'idle', [Abandoned<PointerInput>]>;
		click: Go<'idle', [Abandoned<PointerInput>, ...VirtualPress]>;
		cancel: Go<'idle', [Abandoned<PointerInput>]>;
	};
	keyheld: {
		keyup: Go<'released'>;
		/** Enter clicks while it is still down. */
		click: Go<'idle', [Completed<'keyboard'>, Pressed<'keyboard'>]>;
		cancel: Go<'idle', [Abandoned<'keyboard'>]>;
	};
	released: {
		click: Go<'idle', [Completed<HeldInput>, Pressed<HeldInput>]>;
		cancel: Go<'idle', [Abandoned<HeldInput>]>;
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

export function createPressMachine<Target extends Element>(): PressMachine<Target> {
	return {
		idle: {
			pointerdown: (_, { input, event, currentTarget }) => ({
				state: { name: 'pointerinside', input, pointerId: event.pointerId, currentTarget },
				actions: [{ type: 'pressstart', input, event, currentTarget }]
			}),
			pointerleave: null,
			pointerenter: null,
			pointerup: null,
			keydown: (_, { event, currentTarget }) => ({
				state: { name: 'keyheld', key: event.key, currentTarget },
				actions: [{ type: 'pressstart', input: 'keyboard', event, currentTarget }]
			}),
			keyup: null,
			click: (state, { event, currentTarget }) => ({
				state,
				actions: virtualPress(event, currentTarget)
			}),
			cancel: null
		},
		pointerinside: {
			pointerdown: null,
			pointerleave: (state) => ({ state: { ...state, name: 'pointeroutside' }, actions: [] }),
			pointerenter: null,
			pointerup: ({ input, currentTarget }) => ({
				state: { name: 'released', input, currentTarget },
				actions: []
			}),
			keydown: null,
			keyup: null,
			click: ({ input, currentTarget }, { event }) => ({
				state: { name: 'idle' },
				actions: [
					{ type: 'pressend', completed: false, input, event, currentTarget },
					...virtualPress(event, currentTarget)
				]
			}),
			cancel: ({ input, currentTarget }, { event }) => ({
				state: { name: 'idle' },
				actions: [{ type: 'pressend', completed: false, input, event, currentTarget }]
			})
		},
		pointeroutside: {
			pointerdown: null,
			pointerleave: null,
			pointerenter: (state) => ({ state: { ...state, name: 'pointerinside' }, actions: [] }),
			pointerup: ({ input, currentTarget }, { event }) => ({
				state: { name: 'idle' },
				actions: [{ type: 'pressend', completed: false, input, event, currentTarget }]
			}),
			keydown: null,
			keyup: null,
			click: ({ input, currentTarget }, { event }) => ({
				state: { name: 'idle' },
				actions: [
					{ type: 'pressend', completed: false, input, event, currentTarget },
					...virtualPress(event, currentTarget)
				]
			}),
			cancel: ({ input, currentTarget }, { event }) => ({
				state: { name: 'idle' },
				actions: [{ type: 'pressend', completed: false, input, event, currentTarget }]
			})
		},
		keyheld: {
			pointerdown: null,
			pointerleave: null,
			pointerenter: null,
			pointerup: null,
			keydown: null,
			keyup: ({ currentTarget }) => ({
				state: { name: 'released', input: 'keyboard', currentTarget },
				actions: []
			}),
			click: ({ currentTarget }, { event }) => ({
				state: { name: 'idle' },
				actions: [
					{ type: 'pressend', completed: true, input: 'keyboard', event, currentTarget },
					{ type: 'press', input: 'keyboard', event, currentTarget }
				]
			}),
			cancel: ({ currentTarget }, { event }) => ({
				state: { name: 'idle' },
				actions: [{ type: 'pressend', completed: false, input: 'keyboard', event, currentTarget }]
			})
		},
		released: {
			pointerdown: null,
			pointerleave: null,
			pointerenter: null,
			pointerup: null,
			keydown: null,
			keyup: null,
			click: ({ input, currentTarget }, { event }) => ({
				state: { name: 'idle' },
				actions: [
					{ type: 'pressend', completed: true, input, event, currentTarget },
					{ type: 'press', input, event, currentTarget }
				]
			}),
			cancel: ({ input, currentTarget }, { event }) => ({
				state: { name: 'idle' },
				actions: [{ type: 'pressend', completed: false, input, event, currentTarget }]
			})
		}
	};
}

function virtualPress<Target extends Element>(
	event: MouseEvent,
	currentTarget: Target
): PressStep<Target, 'idle', VirtualPress>['actions'] {
	return [
		{ type: 'pressstart', input: 'virtual', event, currentTarget },
		{ type: 'pressend', completed: true, input: 'virtual', event, currentTarget },
		{ type: 'press', input: 'virtual', event, currentTarget }
	];
}

/** The step for a signal, or `undefined` if the state ignores it. */
export function nextPress<Target extends Element>(
	machine: PressMachine<Target>,
	state: PressState<Target>,
	signal: PressSignal<Target>
): AnyPressStep<Target> | undefined {
	// TypeScript cannot follow that `state` and `signal` match the entry they were just used to look
	// up. This is the only cast.
	const transition = machine[state.name][signal.type] as
		| ((state: PressState<Target>, signal: PressSignal<Target>) => AnyPressStep<Target>)
		| null;
	return transition?.(state, signal);
}

type AnyPressStep<Target extends Element> = {
	readonly state: PressState<Target>;
	readonly actions: readonly (PressStart<Target> | PressEnd<Target> | Press<Target>)[];
};
