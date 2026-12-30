// Writes headless-ui's input-otp/RULES.md by running the rules, so the page shows what the code does.
// `pnpm test input-otp-rules --project=chromium --update-snapshots` rewrites it.
// @ts-expect-error this package has no Node types
import { readFileSync, writeFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import {
	activate,
	clean,
	enter,
	inputmode,
	move,
	pattern,
	settle,
	write,
	type AllowedCharacters,
	type Code
} from '../../headless-ui/src/lib/input-otp/rules.js';

const length = 4;
const slot = (text: string, index: number) => activate(text, index, length);
const range = (text: string, start: number, end: number): Code => ({
	text,
	start,
	end,
	backward: false
});

const show = ({ text, start, end }: Code) => {
	const cells = Array.from({ length }, (_, index) => text[index] ?? '_');
	const last = Math.max(end, start + 1) - 1;
	cells[start] = `[${cells[start]}`;
	cells[last] += ']';
	return `\`${cells.join(' ')}\``;
};

const row = (cells: string[]) => `| ${cells.join(' | ')} |`;
const table = (head: string[], rows: string[][]) =>
	[row(head), row(head.map(() => '---')), ...rows.map(row)].join('\n');

// What the browser does by itself: it replaces the selection, or deletes it.
const type = ({ text, start, end }: Code, char: string) => {
	const next = text.slice(0, start) + char + text.slice(end);
	return settle(range(next, start + 1, start + 1), length, 'insertText');
};
const erase = ({ text, start, end }: Code, inputType: string) => {
	let [from, to] = [start, end];
	if (from === to && inputType === 'deleteContentBackward') from = Math.max(0, from - 1);
	else if (from === to) to = Math.min(text.length, to + 1);
	return settle(range(text.slice(0, from) + text.slice(to), from, from), length, inputType);
};

const edits: [string, Code, (code: Code) => Code][] = [
	['Type 9', slot('', 0), (code) => type(code, '9')],
	['Type 9', slot('12', 0), (code) => type(code, '9')],
	['Type 9', slot('1234', 3), (code) => type(code, '9')],
	['Type 9', range('1234', 1, 3), (code) => type(code, '9')],
	['Type x', slot('12', 0), (code) => write(code, clean('x', 'digits'), length)],
	['Backspace', slot('12', 2), (code) => erase(code, 'deleteContentBackward')],
	['Backspace', slot('1234', 2), (code) => erase(code, 'deleteContentBackward')],
	['Backspace', range('1234', 0, 4), (code) => erase(code, 'deleteContentBackward')],
	['Delete', slot('1234', 1), (code) => erase(code, 'deleteContentForward')],
	['Paste 98', slot('12', 2), (code) => write(code, '98', length)],
	['Paste 98', slot('1234', 1), (code) => write(code, '98', length)],
	['Paste 98', range('1234', 0, 4), (code) => write(code, '98', length)],
	['Paste 9-8 7', slot('', 0), (code) => write(code, clean('9-8 7', 'digits'), length)],
	['Paste 98765', slot('12', 1), (code) => write(code, '98765', length)]
];

const moves: [string, Code, (code: Code) => Code][] = [
	['Focus, not by a click', slot('', 0), ({ text }) => enter(text, length)],
	['Focus, not by a click', slot('12', 0), ({ text }) => enter(text, length)],
	['Focus, not by a click', slot('1234', 0), ({ text }) => enter(text, length)],
	['Click the first slot', slot('12', 2), ({ text }) => slot(text, 0)],
	['Click the last slot', slot('12', 0), ({ text }) => slot(text, 3)],
	['Left', slot('12', 2), (code) => move(code, 'ArrowLeft', false, length)],
	['Left', slot('12', 0), (code) => move(code, 'ArrowLeft', false, length)],
	['Left', range('1234', 1, 3), (code) => move(code, 'ArrowLeft', false, length)],
	['Right', slot('12', 1), (code) => move(code, 'ArrowRight', false, length)],
	['Right', slot('12', 2), (code) => move(code, 'ArrowRight', false, length)],
	['Right', range('1234', 0, 2), (code) => move(code, 'ArrowRight', false, length)],
	['Shift Left', slot('1234', 2), (code) => move(code, 'ArrowLeft', true, length)],
	['Shift Left', slot('12', 2), (code) => move(code, 'ArrowLeft', true, length)],
	['Shift Right', slot('1234', 1), (code) => move(code, 'ArrowRight', true, length)],
	[
		'Shift Left, then Shift Right',
		slot('1234', 2),
		(code) => move(move(code, 'ArrowLeft', true, length), 'ArrowRight', true, length)
	]
];

const run = (steps: typeof edits) =>
	table(
		['Do', 'Before', 'After'],
		steps.map(([name, before, step]) => [name, show(before), show(step(before))])
	);

// A record, so a new set does not compile until it is listed here.
const sets: Record<AllowedCharacters, true> = { digits: true, letters: true, alphanumeric: true };

const page = `<!-- Written by packages/ui/tests/input-otp-rules.spec.ts, which says how to update it. -->

# Input OTP rules

A code of four, digits only. \`_\` is an empty slot and \`[ ]\` is what the next key replaces. There is never a gap between two characters.

## Edits

${run(edits)}

## Moving

${run(moves)}

## What \`allow\` decides

${table(
	['`allow`', '`inputmode`', '`pattern`', '`aB3-４한` becomes'],
	(Object.keys(sets) as AllowedCharacters[]).map((allow) => [
		`\`${allow}\``,
		`\`${inputmode(allow)}\``,
		`\`${pattern(allow, length)}\``,
		`\`${clean('aB3-４한', allow)}\``
	])
)}

## When \`oncomplete\` is called

| Change | \`onvalue\` | \`oncomplete\` |
| --- | --- | --- |
| Typing, pasting or autofill, code still short | yes | no |
| Typing, pasting or autofill, code now full | yes | yes |
| An edit that leaves the code the same | no | no |
| Form reset, or text the browser restored | yes | no |
| Your code sets \`value\` | no | no |
`;

const file = new URL('../../headless-ui/src/lib/input-otp/RULES.md', import.meta.url);

test('the input OTP rules page matches the code', ({}, { config }) => {
	if (['all', 'changed'].includes(config.updateSnapshots)) writeFileSync(file, page);
	expect(readFileSync(file, 'utf8')).toBe(page);
});
