// Writes rules/select.md from the select rules. If the two differ, this test fails. `pnpm rules`
// rewrites the page.
import { expect, test } from '@playwright/test';
import {
	selectKeys,
	selectRules,
	type SelectKind,
	type SelectSignals,
	type SelectState,
	type SelectStep
} from '../src/lib/select/rules.js';

// Records, so a new signal does not compile until it is described here.
const others: { [State in SelectState]: Record<SelectSignals[State], string> } = {
	closed: { open: 'press the button', openfirst: '', openlast: '', letter: 'a letter' },
	open: {
		move: 'the keys in list.md',
		letter: 'a letter',
		choose: 'press an option',
		close: 'press the button',
		leave: 'Tab, a press elsewhere, the window losing focus, being disabled or removed'
	}
};
const active: Record<SelectStep['active'], string> = {
	chosen: 'the first chosen one, or else the first option',
	first: 'the first option',
	last: 'the last option',
	list: 'as in list.md',
	none: ''
};
const kinds: Record<SelectKind, string> = { one: 'Select', many: 'MultiSelect' };

function inputs(state: SelectState, signal: string) {
	const keys = Object.entries(selectKeys[state])
		.filter(([, meaning]) => meaning === signal)
		.map(([key]) => (key === ' ' ? 'Space' : key));
	const other = (others[state] as Record<string, string>)[signal];
	return [...keys, ...(other ? [other] : [])].join(', ');
}

test('rules/select.md matches the rules', () => {
	const page = [
		'<!-- Written by tests/select-rules.spec.ts. Run `pnpm rules` instead of editing. -->',
		'',
		'# Select rules',
		'',
		'Focus stays on the button the whole time. The value changes only where the table says "chosen".',
		...(Object.keys(kinds) as SelectKind[]).flatMap((kind) => [
			'',
			`## ${kinds[kind]}`,
			'',
			'| State | Signal | From | Next state | Active option after | Value |',
			'| --- | --- | --- | --- | --- | --- |',
			...(['closed', 'open'] as const).flatMap((state) =>
				Object.entries<SelectStep>(selectRules[kind][state]).map(
					([signal, step]) =>
						`| ${[state, signal, inputs(state, signal), step.to, active[step.active], step.choose ? 'the active option is chosen' : ''].join(' | ')} |`
				)
			)
		]),
		'',
		'Space is a letter in the middle of a search. A disabled option is never active or chosen.',
		'',
		'## What we decide instead of the browser',
		'',
		'- Tab closes the list without choosing. Some native selects choose the active option then.',
		'- Escape closes only the list, never the dialog around it.',
		'- Holding Enter or Space acts once. A plain button would open and choose in turns.',
		'- The popup is `popover="manual"`, so the browser never closes it, or anything else because of it.',
		'- The button takes focus when pressed, which Safari does not do on its own.',
		''
	].join('\n');
	expect(page, 'Run `pnpm rules` to update it').toMatchSnapshot(['rules', 'select.md']);
});
