// Type tests. `pnpm run check` fails if a rule is broken or a wrong use stops being an error.
import {
	createPressMachine,
	type PressMachine,
	type PressRules,
	type PressSignal,
	type PressState,
	type PressStateName
} from './press-machine.js';

const expectNever = <T extends never>(): T | void => {};

type Held = Exclude<PressStateName, 'idle'>;
type Effects<Name extends PressStateName, Type extends keyof PressRules[Name]> =
	PressRules[Name][Type] extends { effects: infer E extends readonly { do: string }[] } ? E : never;
type Kinds<E extends readonly { do: string }[]> = { [I in keyof E]: E[I]['do'] };

/** The hold ends once: completed, abandoned, or abandoned for a click that is a press of its own. */
type GoodEnd =
	| ['complete', 'press']
	| ['abandon']
	| ['abandon', 'start', 'complete', 'press'];

/** Transitions out of a held state that end the hold in any other way, or that stay and act. */
type BadEnds = {
	[Name in Held]: {
		[Type in keyof PressRules[Name]]: PressRules[Name][Type] extends { to: 'idle' }
			? Kinds<Effects<Name, Type>> extends GoodEnd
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

/** Signals other than `click` that press, which would run ahead of the browser. */
type EarlyPress = {
	[Name in PressStateName]: {
		[Type in keyof PressRules[Name]]: Type extends 'click'
			? never
			: 'press' extends Kinds<Effects<Name, Type>>[number]
				? [Name, Type]
				: never;
	}[keyof PressRules[Name]];
}[PressStateName];
expectNever<EarlyPress>();

type Button = HTMLButtonElement;

const machine = createPressMachine<Button>();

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

// @ts-expect-error a cancel must say what caused it
export const unexplained: PressSignal<Button, 'cancel'> = { type: 'cancel', event: undefined };

// @ts-expect-error idle holds no pointer
export const idle: PressState<Button, 'idle'> = { name: 'idle', pointerId: 1 };
