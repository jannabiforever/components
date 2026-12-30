// Writes rules/command.md by running the command rules, so the page shows what the code does. If the
// two differ, this test fails. `pnpm rules` rewrites the page.
import { expect, test } from '@playwright/test';
import {
	commandEnter,
	commandMatches,
	commandStatus,
	findCommands,
	matchCommand,
	type CommandItem
} from '../src/lib/command/rules.js';
import { isListGroup, type ListEntries } from '../src/lib/list/rules.js';

const command = (label: string, ...keywords: string[]): CommandItem => ({ value: label, label, keywords });
const searches: [label: string, keyword: string, text: string][] = [
	['Open calendar', 'date', 'OPEN C'],
	['Open calendar', 'date', 'cal'],
	['Open calendar', 'date', 'cal op'],
	['Open calendar', 'date', 'end'],
	['Open calendar', 'date', 'dat'],
	['Open calendar', 'date', 'open date'],
	['Open calendar', 'date', 'open file'],
	['Open calendar', 'date', 'ocal'],
	['Éclair', '', 'ecl'],
	['설정 열기', '', '여'],
	['설정 열기', '', '정']
];
const entries: ListEntries<CommandItem> = [
	command('Local files'),
	{ label: 'Tools', items: [command('Scale'), command('Open calendar'), command('Mail')] },
	{ label: 'Apps', items: [command('Clock', 'calendar'), command('Calculator')] }
];
const shown = (query: string) =>
	findCommands(entries, query, matchCommand)
		.map((entry) =>
			isListGroup(entry)
				? `${entry.label} (${entry.items.map(({ label }) => label).join(', ')})`
				: entry.label
		)
		.join(', ') || 'nothing';
const row = (cells: readonly string[]) => `| ${cells.join(' | ')} |`;
const table = (head: readonly string[], rows: readonly (readonly string[])[]) =>
	[row(head), row(head.map(() => '---')), ...rows.map(row)];

test('rules/command.md matches the rules', () => {
	const page = [
		'<!-- Written by tests/command-rules.spec.ts. Run `pnpm rules` instead of editing. -->',
		'',
		'# Command rules',
		'',
		'Focus stays in the text field, and the list is always there. Moving between commands is in [the list rules](list.md).',
		'',
		'## What matches',
		'',
		`From best to worst: ${commandMatches.map((match) => `\`${match}\``).join(', ')}. Every word of the text has to be found, and the worst place counts.`,
		'',
		...table(
			['Label', 'Keyword', 'Text', 'Found at'],
			searches.map(([label, keyword, text]) => [
				label,
				keyword || '-',
				`\`${text}\``,
				matchCommand(command(label, ...(keyword ? [keyword] : [])), text)
			])
		),
		'',
		'## Order',
		'',
		'Best match first. A group stays together and goes where its best command would. Equal matches keep the order of the app. Clock has the keyword `calendar`.',
		'',
		...table(
			['Text', 'Shown'],
			['', 'cal', 'c', 'x'].map((query) => [query ? `\`${query}\`` : '(empty)', shown(query)])
		),
		'',
		'## Which command is active',
		'',
		'- The first one when the menu appears, and again whenever the text changes.',
		'- When other commands come in, the active one stays active. If it is gone, the first one is.',
		'- The one under the pointer, once the pointer moves.',
		'',
		'## Enter',
		'',
		...table(
			['Active command', 'Pressed', 'Held down'],
			[true, false].map((hasActive) => [
				hasActive ? 'yes' : 'none',
				commandEnter(hasActive, false),
				commandEnter(hasActive, true)
			])
		),
		'',
		'## Message',
		'',
		...table(
			['Commands shown', 'All there', 'Still loading'],
			[0, 3].map((count) => [String(count), commandStatus(count, false), commandStatus(count, true)])
		),
		'',
		'While loading, the commands that are there can be used.',
		'',
		'## What we decide instead of the browser',
		'',
		'- Enter never submits a form around the menu.',
		'- Choosing keeps the text and the focus. Clear the text in `onchoose` if you want.',
		'- Pressing a command does not take focus from the text field.',
		'- Autofill, capitals and spell checking are off.',
		'- Enter and arrows belong to the input method while Korean or Japanese is being composed.',
		'- Escape does nothing by itself. In a dialog, the Escape rules of the `Dialog.Provider` decide.',
		'- No shortcut opens the menu until the app listens for one.',
		''
	].join('\n');
	expect(page, 'Run `pnpm rules` to update it').toMatchSnapshot(['rules', 'command.md']);
});
