// Shared by the sections of RULES.md. `rules.spec.ts` puts them together.

type Transition = { from: string; on: string; to: string; runs: string[] };

/** Every transition that a machine makes, found by sending each signal to each state. */
export function transitionsOf<State extends { name: string }, Signal extends { type: string }, Action>(
	next: (
		state: State,
		signal: Signal
	) => { readonly state: State; readonly actions: readonly Action[] } | undefined,
	states: Record<string, State>,
	signals: Record<string, Signal>,
	label: (action: Action) => string
): Transition[] {
	return Object.values(states).flatMap((from) =>
		Object.values(signals).flatMap((signal) => {
			const step = next(from, signal);
			if (!step) return [];
			return [
				{ from: from.name, on: signal.type, to: step.state.name, runs: step.actions.map(label) }
			];
		})
	);
}

/** The diagram and the table of a machine. */
export function transitionLines(transitions: Transition[]) {
	return [
		'```mermaid',
		'stateDiagram-v2',
		'    [*] --> idle',
		...transitions.map(({ from, on, to }) => `    ${from} --> ${to}: ${on}`),
		'```',
		'',
		'| State | Signal | Next state | Runs |',
		'| --- | --- | --- | --- |',
		...transitions.map(
			({ from, on, to, runs }) =>
				`| ${from} | ${on} | ${to} | ${runs.map((name) => `\`${name}\``).join(', ')} |`
		),
		'',
		'A signal that is not listed for a state is ignored in it.',
		''
	];
}

const actors: Record<string, string> = {
	browser: 'Browser',
	press: '`press`',
	hover: '`hover`',
	focus: '`focus`',
	input: 'Input type',
	app: 'App'
};

export function causeTable(causes: Record<string, string>) {
	return [
		'| Who | Cause | When |',
		'| --- | --- | --- |',
		...Object.entries(causes).map(
			([cause, when]) => `| ${actors[cause.split(':')[0] ?? '']} | \`${cause}\` | ${when} |`
		)
	];
}
