// Type tests. `pnpm run check` fails if a rule is broken or a wrong use stops being an error.
import type {
	PressMachine,
	PressRules,
	PressSignal,
	PressState,
	PressStateName
} from './press-machine.js';

const expectNever = <T extends never>(): T | void => {};

type Held = Exclude<PressStateName, 'idle'>;
type Effects<Name extends PressStateName, Type extends keyof PressRules[Name]> =
	PressRules[Name][Type] extends { effects: infer E extends readonly { do: string }[] } ? E : never;
type Kinds<E extends readonly { do: string }[]> = { [I in keyof E]: E[I]['do'] };

/** Transitions out of a held state that end the hold without one `pressend`, or the reverse. */
type BadEnds = {
	[Name in Held]: {
		[Type in keyof PressRules[Name]]: PressRules[Name][Type] extends { to: 'idle' }
			? Kinds<Effects<Name, Type>> extends ['complete', 'press'] | ['abandon']
				? never
				: [Name, Type]
			: Kinds<Effects<Name, Type>> extends []
				? never
				: [Name, Type];
	}[keyof PressRules[Name]];
}[Held];
expectNever<BadEnds>();

/** Held states that `cancel` does not return to idle, where a press could get stuck. */
type Stuck = {
	[Name in Held]: PressRules[Name] extends { cancel: { to: 'idle' } } ? never : Name;
}[Held];
expectNever<Stuck>();

type Button = HTMLButtonElement;

/** The rules can be implemented without a cast. */
export const machine: PressMachine<Button> = {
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
		virtualclick: (state, { event, currentTarget }) => ({
			state,
			actions: [
				{ type: 'pressstart', input: 'virtual', event, currentTarget },
				{ type: 'pressend', completed: true, input: 'virtual', event, currentTarget },
				{ type: 'press', input: 'virtual', event, currentTarget }
			]
		}),
		cancel: null
	},
	pointerinside: {
		pointerdown: null,
		pointerleave: (state) => ({ state: { ...state, name: 'pointeroutside' }, actions: [] }),
		pointerenter: null,
		pointerup: ({ input, currentTarget }, { event }) => ({
			state: { name: 'idle' },
			actions: [
				{ type: 'pressend', completed: true, input, event, currentTarget },
				{ type: 'press', input, event, currentTarget }
			]
		}),
		keydown: null,
		keyup: null,
		virtualclick: null,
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
		virtualclick: null,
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
		keyup: ({ currentTarget }, { event }) => ({
			state: { name: 'idle' },
			actions: [
				{ type: 'pressend', completed: true, input: 'keyboard', event, currentTarget },
				{ type: 'press', input: 'keyboard', event, currentTarget }
			]
		}),
		virtualclick: null,
		cancel: ({ currentTarget }, { event }) => ({
			state: { name: 'idle' },
			actions: [{ type: 'pressend', completed: false, input: 'keyboard', event, currentTarget }]
		})
	}
};

export const wrong: Pick<PressMachine<Button>, 'pointeroutside' | 'keyheld'> = {
	pointeroutside: {
		...machine.pointeroutside,
		pointerup: ({ input, currentTarget }, { event }) => ({
			state: { name: 'idle' },
			// @ts-expect-error releasing outside must not count as a press
			actions: [{ type: 'press', input, event, currentTarget }]
		}),
		// @ts-expect-error a cancelled press must return to idle
		cancel: (state) => ({ state, actions: [] }),
		// @ts-expect-error transitions are synchronous
		pointerenter: async (state) => ({ state: { ...state, name: 'pointerinside' }, actions: [] }),
		// @ts-expect-error an ignored signal cannot have a transition
		keydown: (state) => ({ state, actions: [] })
	},
	// @ts-expect-error every signal needs an entry
	keyheld: { keyup: machine.keyheld.keyup, cancel: machine.keyheld.cancel }
};

export function read(state: PressState<Button>, signal: PressSignal<Button>) {
	// @ts-expect-error there may be no pointer
	void state.pointerId;
	// @ts-expect-error a key cannot move outside
	void (state.name === 'keyoutside');
	// @ts-expect-error a cancel may have no DOM event
	void signal.event.type;
}

// @ts-expect-error idle holds no pointer
export const idle: PressState<Button, 'idle'> = { name: 'idle', pointerId: 1 };
