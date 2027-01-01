// Writes RULES.md from the tables that `effectPress` runs. If it differs, this fails. Update it with
// `pnpm rules`. `effect-press.spec.ts` checks the behaviour in browsers.
import { expect, test } from '@playwright/test';
import {
	effectPressRules,
	type EffectPressAction,
	type EffectPressRule,
	type EffectPressSignal,
	type EffectPressState
} from '../src/lib/rules.js';

// Records, so a new state, signal or action does not compile until it is added here.
const states: Record<EffectPressState, string> = {
	idle: 'Nothing is running.',
	pending: 'At least one Effect has not finished. Its cleanup counts as running.',
	destroyed: 'The component is gone.'
};
const signals: Record<EffectPressSignal, string> = {
	'user:press-ignore': "A press, with `whilePending: 'ignore'`.",
	'user:press-restart': "A press, with `whilePending: 'restart'`.",
	'app:cancel': 'The app called `cancel()`.',
	'effect:finished': 'The last Effect finished, failed or was interrupted, and its cleanup is done.',
	'app:destroyed': 'The component that called `effectPress` was destroyed.'
};
const actions: Record<EffectPressAction, string> = {
	run: 'runs the Effect',
	'interrupt-and-run': 'interrupts what runs, and runs the Effect without waiting for its cleanup',
	interrupt: 'interrupts what runs',
	'drop-press': 'drops the press, and stops its native action if the running press did',
	nothing: 'does nothing',
	'cannot-happen': '-'
};
const names = <Name extends string>(record: Record<Name, unknown>) => Object.keys(record) as Name[];

const cell = (state: EffectPressState, { to, action }: EffectPressRule) =>
	action === 'cannot-happen' ? '-' : to === state ? actions[action] : `${actions[action]} → ${to}`;

const row = (cells: readonly string[]) => `| ${cells.join(' | ')} |`;
const text = [
	'<!-- Written by tests/rules.spec.ts. Run `pnpm rules` instead of editing. -->',
	'',
	'# What `effectPress` does',
	'',
	'The code is in `src/lib/rules.ts`. `→` names the new state. Without it, the state stays. `-` cannot happen.',
	'',
	row(['', ...names(states).map((state) => `\`${state}\``)]),
	row(Array(names(states).length + 1).fill('---')),
	...names(signals).map((signal) =>
		row([`\`${signal}\``, ...names(states).map((state) => cell(state, effectPressRules[state][signal]))])
	),
	'',
	'| State | |',
	'| --- | --- |',
	...names(states).map((state) => row([`\`${state}\``, states[state]])),
	'',
	'| Signal | When |',
	'| --- | --- |',
	...names(signals).map((signal) => row([`\`${signal}\``, signals[signal]])),
	'',
	'- `pending` is true until every Effect has finished, also after the component is gone.',
	'- An Effect made with `Effect.uninterruptible` runs to its end whatever interrupts it.',
	'- A defect goes to `reportError`. An interruption is not an error.',
	''
].join('\n');

test('RULES.md matches the rules', () => {
	expect(text).toMatchSnapshot('RULES.md');
});

test('after the component is gone nothing runs again', () => {
	for (const signal of names(signals)) {
		const rule: EffectPressRule = effectPressRules.destroyed[signal];
		expect(rule.to).toBe('destroyed');
		expect(rule.action).not.toMatch(/run$/);
	}
});
