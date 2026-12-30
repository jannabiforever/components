// Writes rules/combobox.md by running the combobox rules, so the page shows what the code does. If
// the two differ, this test fails. `pnpm rules` rewrites the page.
import { expect, test } from '@playwright/test';
import {
	activeAfterTyping,
	enterDoes,
	fieldText,
	labelContains,
	nextCombobox,
	type ComboboxChoices,
	type ComboboxField,
	type ComboboxHighlight,
	type ComboboxSignal,
	type ComboboxState,
	type ComboboxStateName
} from '../src/lib/combobox/rules.js';

// Records, so that a new state, choice or signal does not compile until it is added here.
const states: { [Name in ComboboxStateName]: Extract<ComboboxState, { name: Name }> } = {
	closed: { name: 'closed' },
	browsing: { name: 'browsing' },
	searching: { name: 'searching', query: 'ap' }
};
type SignalName = Exclude<ComboboxSignal['type'], 'type'> | 'type text' | 'delete all text';
const signals: Record<SignalName, { signal: ComboboxSignal; made: string }> = {
	open: { signal: { type: 'open' }, made: 'Click on the field or its arrow, ArrowDown, ArrowUp, Alt+ArrowDown' },
	'type text': { signal: { type: 'type', text: 'ap' }, made: 'Any change that leaves text' },
	'delete all text': { signal: { type: 'type', text: '' }, made: 'Any change that leaves nothing' },
	choose: { signal: { type: 'choose' }, made: 'Enter on the active option, click on an option' },
	clear: { signal: { type: 'clear' }, made: 'The clear button' },
	backspace: { signal: { type: 'backspace' }, made: 'Backspace in an empty field' },
	close: {
		signal: { type: 'close' },
		made: 'Escape, a click outside, focus going elsewhere, Alt+ArrowUp, click on the arrow'
	}
};
const values = {
	choose: 'the option is chosen',
	clear: 'cleared',
	removelast: 'the last one is removed'
};
const kinds: Record<string, ComboboxChoices> = {
	'One option, shown in the field': { afterChoose: 'close', emptied: 'clear', backspace: 'keep' },
	'One option, shown outside the field': { afterChoose: 'close', emptied: 'keep', backspace: 'keep' },
	'Many options': { afterChoose: 'stay', emptied: 'keep', backspace: 'removelast' }
};
const fields = Object.keys({ value: true, search: true } satisfies Record<ComboboxField, true>) as ComboboxField[];
const highlights = Object.keys({ first: true, none: true } satisfies Record<ComboboxHighlight, true>) as ComboboxHighlight[];
const allStates = Object.values(states);
const searches: [label: string, text: string][] = [
	['Apple', 'APP'],
	['Apple', ' ple '],
	['Éclair', 'ecl'],
	['한국', 'ㅎ'],
	['한국', '하'],
	['한국', '국'],
	['한국', '학'],
	['Apple', 'ape']
];
const row = (cells: readonly string[]) => `| ${cells.join(' | ')} |`;
const table = (head: readonly string[], rows: readonly (readonly string[])[]) =>
	[row(head), row(head.map(() => '---')), ...rows.map(row)];

test('rules/combobox.md matches the rules', () => {
	const page = [
		'<!-- Written by tests/combobox-rules.spec.ts. Run `pnpm rules` instead of editing. -->',
		'',
		'# Combobox rules',
		'',
		'Focus stays in the text field. Moving between options is in [the list rules](list.md).',
		'',
		'- `closed`: no list',
		'- `browsing`: the list is open with every option',
		'- `searching`: the list is open with the options that match the text',
		'',
		'## Signals',
		'',
		...table(
			['Signal', 'Made by'],
			Object.entries(signals).map(([name, { made }]) => [name, made])
		),
		...Object.entries(kinds).flatMap(([title, choices]) => [
			'',
			`## ${title}`,
			'',
			...table(
				['Signal', ...allStates.map(({ name }) => name), 'Value'],
				Object.entries(signals).map(([name, { signal }]) => {
					const steps = allStates.map((state) => nextCombobox(choices, state, signal));
					const change = steps.find((step) => step?.value)?.value;
					return [name, ...steps.map((step) => step?.state.name ?? '-'), change ? values[change] : 'stays'];
				})
			)
		]),
		'',
		'`-` means that nothing happens, to the value either.',
		'',
		'## What the field shows',
		'',
		'With Banana chosen, and `ap` typed when searching. This is worked out and never stored, so text that was not chosen is gone once the list closes.',
		'',
		...table(
			['The field is for', ...allStates.map(({ name }) => name)],
			fields.map((field) => [
				`the ${field}`,
				...allStates.map((state) => fieldText(field, state, 'Banana') || '(empty)')
			])
		),
		'',
		'## Which option is active',
		'',
		'Opening makes the chosen option active. Without one, ArrowDown takes the first, ArrowUp the last, and a click none. After typing:',
		'',
		...table(
			['`highlight`', 'Text typed', 'All text deleted'],
			highlights.map((highlight) => [
				highlight,
				activeAfterTyping(highlight, 'ap'),
				activeAfterTyping(highlight, '')
			])
		),
		'',
		'## Enter',
		'',
		...table(
			['State', 'With an active option', 'Without one'],
			allStates.map((state) => [state.name, enterDoes(state, true), enterDoes(state, false)])
		),
		'',
		'`browser` means that Enter submits the form, as in any text field. With the list open it never does, so a search without a match does not send the old value.',
		'',
		'## What matches',
		'',
		...table(
			['Label', 'Text', 'Matches'],
			searches.map(([label, text]) => [
				label,
				`\`${text}\``,
				labelContains({ value: label, label }, text) ? 'yes' : 'no'
			])
		),
		'',
		'## What we decide instead of the browser',
		'',
		'- Clicking a field that shows a value selects its text, so that typing replaces it.',
		'- Tab leaves without choosing. The list and the small buttons are not Tab stops, except the clear button.',
		'- Switching to another window keeps the list open.',
		'- Escape goes through the Escape rules of the `Dialog.Provider`, like any popover.',
		'- Autofill, capitals and spell checking are off.',
		'- Enter, arrows and Backspace belong to the input method while Korean or Japanese is being composed.',
		'- Holding Enter chooses once.',
		''
	].join('\n');
	expect(page, 'Run `pnpm rules` to update it').toMatchSnapshot(['rules', 'combobox.md']);
});
