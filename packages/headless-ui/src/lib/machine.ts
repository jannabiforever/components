/**
 * Turns a table of rules, written as a type, into the shape its implementation must have. An
 * implementation that breaks a rule does not compile. `press-machine.ts` derives its own shape
 * from the same `Go`, because its actions also depend on the input.
 */

/** Go to a state and run these actions, in this order. */
export type Go<To extends string, Runs extends readonly unknown[] = []> = { to: To; runs: Runs };

type Named = Record<string, unknown>;

/**
 * One entry for every state and signal. A listed transition is a synchronous function that returns
 * exactly the state and actions in `Rules`. An ignored one is `null`, so it can do nothing.
 */
export type Machine<States extends Named, Signals extends Named, Actions extends Named, Rules> = {
	readonly [Name in keyof Rules & keyof States]: {
		readonly [Type in keyof Signals]: Type extends keyof Rules[Name]
			? Rules[Name][Type] extends Go<infer To extends keyof States & string, infer Runs>
				? (
						state: States[Name],
						signal: Signals[Type]
					) => {
						readonly state: States[To];
						readonly actions: { readonly [I in keyof Runs]: Actions[Runs[I] & keyof Actions] };
					}
				: never
			: null;
	};
};

export type Step<State, Action> = { readonly state: State; readonly actions: readonly Action[] };

/** The step for a signal, or `undefined` if the state ignores it. */
export function next<
	State extends { readonly name: string },
	Signal extends { readonly type: string },
	Action
>(
	machine: { readonly [Name in State['name']]: { readonly [Type in Signal['type']]: unknown } },
	state: State,
	signal: Signal
): Step<State, Action> | undefined {
	// TypeScript cannot follow that `state` and `signal` match the entry they were just used to look
	// up. This is the only cast, and the wrappers around `next` fix its types to one machine.
	const transition = machine[state.name as State['name']][signal.type as Signal['type']] as
		| ((state: State, signal: Signal) => Step<State, Action>)
		| null;
	return transition?.(state, signal);
}
