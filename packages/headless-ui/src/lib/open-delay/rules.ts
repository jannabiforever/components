/**
 * The rules of something that opens on hover or keyboard focus. `OpenDelayRules` is the single
 * source: `OpenDelayMachine` is derived from it.
 */
import { next, type Go, type Machine, type Step } from '../machine.js';

type States = {
	closed: { readonly name: 'closed' };
	/** The pointer is on the trigger, and the open delay is running. */
	waitingtoopen: { readonly name: 'waitingtoopen' };
	open: { readonly name: 'open' };
	/** Still on the screen, and the close delay is running. */
	waitingtoclose: { readonly name: 'waitingtoclose' };
};

type Signals = {
	/** The pointer came onto the trigger or the popup. */
	point: { readonly type: 'point' };
	/** The same, while another one in the group is open or has just closed. */
	pointwarm: { readonly type: 'pointwarm' };
	/** Visible focus arrived, or the app opened it. */
	now: { readonly type: 'now' };
	/** Neither the pointer nor visible focus is on the trigger or the popup any more. */
	release: { readonly type: 'release' };
	/** The delay of the current state is over. */
	timeup: { readonly type: 'timeup' };
	/** It has to go at once, whatever is still on it. */
	dismiss: { readonly type: 'dismiss' };
};

type Actions = {
	open: { readonly type: 'open' };
	close: { readonly type: 'close' };
};

export type OpenDelayStateName = keyof States;
export type OpenDelaySignalType = keyof Signals;
export type OpenDelayState<Name extends OpenDelayStateName = OpenDelayStateName> = States[Name];
export type OpenDelaySignal<Type extends OpenDelaySignalType = OpenDelaySignalType> = Signals[Type];

/**
 * Every transition. A signal that is not listed for a state is ignored in it. Going into a
 * `waiting…` state starts its delay, and leaving that state stops it.
 */
export type OpenDelayRules = {
	closed: {
		point: Go<'waitingtoopen'>;
		pointwarm: Go<'open', ['open']>;
		now: Go<'open', ['open']>;
	};
	waitingtoopen: {
		now: Go<'open', ['open']>;
		release: Go<'closed'>;
		timeup: Go<'open', ['open']>;
		dismiss: Go<'closed'>;
	};
	open: {
		release: Go<'waitingtoclose'>;
		dismiss: Go<'closed', ['close']>;
	};
	waitingtoclose: {
		point: Go<'open'>;
		pointwarm: Go<'open'>;
		now: Go<'open'>;
		timeup: Go<'closed', ['close']>;
		dismiss: Go<'closed', ['close']>;
	};
};

export type OpenDelayMachine = Machine<States, Signals, Actions, OpenDelayRules>;

const machine: OpenDelayMachine = {
	closed: {
		point: () => ({ state: { name: 'waitingtoopen' }, actions: [] }),
		pointwarm: () => ({ state: { name: 'open' }, actions: [{ type: 'open' }] }),
		now: () => ({ state: { name: 'open' }, actions: [{ type: 'open' }] }),
		release: null,
		timeup: null,
		dismiss: null
	},
	waitingtoopen: {
		point: null,
		pointwarm: null,
		now: () => ({ state: { name: 'open' }, actions: [{ type: 'open' }] }),
		release: () => ({ state: { name: 'closed' }, actions: [] }),
		timeup: () => ({ state: { name: 'open' }, actions: [{ type: 'open' }] }),
		dismiss: () => ({ state: { name: 'closed' }, actions: [] })
	},
	open: {
		point: null,
		pointwarm: null,
		now: null,
		release: () => ({ state: { name: 'waitingtoclose' }, actions: [] }),
		timeup: null,
		dismiss: () => ({ state: { name: 'closed' }, actions: [{ type: 'close' }] })
	},
	waitingtoclose: {
		point: () => ({ state: { name: 'open' }, actions: [] }),
		pointwarm: () => ({ state: { name: 'open' }, actions: [] }),
		now: () => ({ state: { name: 'open' }, actions: [] }),
		release: null,
		timeup: () => ({ state: { name: 'closed' }, actions: [{ type: 'close' }] }),
		dismiss: () => ({ state: { name: 'closed' }, actions: [{ type: 'close' }] })
	}
};

/** The step for a signal, or `undefined` if the state ignores it. */
export function nextOpenDelay(
	state: OpenDelayState,
	signal: OpenDelaySignal
): Step<OpenDelayState, Actions[keyof Actions]> | undefined {
	return next(machine, state, signal);
}
