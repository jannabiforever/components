// Writes src/lib/copy/RULES.md by running the rules, so the page shows what the code does. If the
// two differ, this test fails. `pnpm rules` rewrites the page.
import { expect, test } from '@playwright/test';
import {
	nextCopy,
	type CopyFailure,
	type CopySignals,
	type CopySignalType,
	type CopyStateName,
	type CopyStates
} from '../src/lib/copy/rules.js';

// These are records, so a new state, signal or cause does not compile until it is added here.
const states: CopyStates = {
	idle: { name: 'idle' },
	writing: { name: 'writing' },
	copied: { name: 'copied' },
	failed: { name: 'failed', cause: 'browser:refused' }
};

const signals: CopySignals = {
	'app:copy': { type: 'app:copy' },
	'browser:written': { type: 'browser:written' },
	'browser:not-written': { type: 'browser:not-written', cause: 'browser:refused' },
	'copy:shown': { type: 'copy:shown' }
};

const signalNotes: Record<CopySignalType, string> = {
	'app:copy': 'The app called `copy(text)`.',
	'browser:written': 'The text is in the clipboard.',
	'browser:not-written': 'It is not, for one of the causes below.',
	'copy:shown': 'The result was shown for `showFor` milliseconds.'
};

const causes: Record<CopyFailure, string> = {
	'browser:no-clipboard': 'The page has no `navigator.clipboard`, as on plain http.',
	'browser:refused': 'The page was not focused, or lacks the permission.'
};

const names = Object.keys(states) as CopyStateName[];
const types = Object.keys(signals) as CopySignalType[];

const page = [
	'<!-- Written by tests/copy-rules.spec.ts. Run `pnpm rules` instead of editing. -->',
	'',
	'# Copy rules',
	'',
	'The state after each signal. A dash means that the signal does nothing.',
	'',
	`| State | ${types.map((type) => `\`${type}\``).join(' | ')} |`,
	`| --- |${types.map(() => ' --- |').join('')}`,
	...names.map(
		(name) =>
			`| ${name} | ${types.map((type) => nextCopy(states[name], signals[type])?.name ?? '-').join(' | ')} |`
	),
	'',
	'Copying again while `writing` starts over: the answer to the earlier write is ignored.',
	'',
	'## Signals',
	'',
	'| Signal | When |',
	'| --- | --- |',
	...types.map((type) => `| \`${type}\` | ${signalNotes[type]} |`),
	'',
	'## Why a copy fails',
	'',
	'| Cause | When |',
	'| --- | --- |',
	...Object.entries(causes).map(([cause, when]) => `| \`${cause}\` | ${when} |`),
	''
].join('\n');

test('RULES.md matches the copy rules', () => {
	expect(page).toMatchSnapshot(['src', 'lib', 'copy', 'RULES.md']);
});
