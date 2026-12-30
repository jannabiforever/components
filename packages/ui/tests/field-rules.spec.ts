// Writes headless-ui's field/RULES.md by running the rules, so the page shows what the code does.
// `pnpm test field-rules --project=chromium --update-snapshots` rewrites it.
// @ts-expect-error this package has no Node types
import { readFileSync, writeFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import {
	buttonProps,
	elementProps,
	inputProps,
	invalidMessages,
	isInvalid,
	noField,
	type ButtonRole,
	type ElementRole,
	type FieldState,
	type Invalid,
	type OwnControlProps
} from '../../headless-ui/src/lib/field/rules.js';

// Records, so a new role does not compile until it is listed here.
const buttonRoles: Record<ButtonRole, true> = {
	button: true,
	checkbox: true,
	combobox: true,
	switch: true
};
const elementRoles: Record<ElementRole, true> = {
	checkbox: true,
	combobox: true,
	group: true,
	listbox: true,
	radiogroup: true,
	slider: true,
	spinbutton: true,
	switch: true,
	textbox: true
};

type Build = (field: FieldState, own: OwnControlProps, id: string) => object;
const controls: [string, Build][] = [
	['`<input>`, `<select>`, `<textarea>`', inputProps],
	...Object.keys(buttonRoles).map((role): [string, Build] => [
		`\`<button role="${role}">\``,
		(...args) => buttonProps(role as ButtonRole, ...args)
	]),
	...Object.keys(elementRoles).map((role): [string, Build] => [
		`\`<div role="${role}">\``,
		(...args) => elementProps(role as ElementRole, ...args)
	])
];

const situations: [string, Partial<FieldState>][] = [
	['Label', { labels: ['label'] }],
	['Title', { titles: ['title'] }],
	['Description', { descriptions: ['description'] }],
	['Invalid', { invalid: true }],
	['Required', { required: true }],
	['Disabled', { disabled: true }],
	['In a disabled FieldSet', { setDisabled: true }]
];

const show = (props: object) =>
	Object.entries(props)
		.filter(([name, value]) => value !== undefined && name !== 'id' && name !== 'role')
		.map(([name, value]) => `\`${value === true ? name : `${name}="${value}"`}\``)
		.join(', ') || '-';

const row = (cells: string[]) => `| ${cells.join(' | ')} |`;
const table = (head: string[], rows: string[][]) =>
	[row(head), row(head.map(() => '---')), ...rows.map(row)].join('\n');

const invalids: [string, Invalid][] = [
	['`undefined`, `false`', undefined],
	['`[]`', []],
	['`[undefined]`', [undefined]],
	['`true`', true],
	["`['Too short']`", ['Too short']],
	["`[{ message: 'Too short' }]`", [{ message: 'Too short' }]],
	['`[{}]`', [{}]]
];

const page = `<!-- Written by packages/ui/tests/field-rules.spec.ts, which says how to update it. -->

# Field rules

## What a control is given

Each column shows only what that one thing adds. "-" means nothing is added, because the browser already does it or ARIA does not allow it on that role.

${table(
	['Control', ...situations.map(([name]) => name)],
	controls.map(([name, build]) => [
		name,
		...situations.map(([, state]) => show(build({ ...noField, ...state }, {}, 'control')))
	])
)}

A label on an \`<input>\` or \`<button>\` is tied with \`<label for>\`, so nothing is added to the control. A plain button is named by its label and its own text, because the text is its value.

The control's own \`aria-label\`, \`aria-labelledby\` and \`aria-invalid\` win over the Field. Its own \`aria-describedby\` comes first and the Field's is added. It is disabled or required when either says so.

## What a click on the label does

| Control | \`labelClick\` | Result | Done by |
| --- | --- | --- | --- |
| \`<input>\`, \`<select>\`, \`<textarea>\` | not offered | focus, and toggles a checkbox or radio | browser |
| \`<button>\` | \`activate\` | click | browser |
| \`<button>\` | \`focus\` | focus only | Field, which stops the browser's click |
| other elements | \`activate\` | focus and click | Field |
| other elements | \`focus\` | focus only | Field |

Nothing happens if the control is disabled, if the label's own \`onclick\` calls \`preventDefault()\`, or if the click was on a link or control inside the label.

## What \`invalid\` means

${table(
	['Value', '\`aria-invalid\`', 'Messages'],
	invalids.map(([name, value]) => [
		name,
		isInvalid(value) ? 'yes' : 'no',
		invalidMessages(value).join(', ') || '-'
	])
)}
`;

const file = new URL('../../headless-ui/src/lib/field/RULES.md', import.meta.url);

test('the field rules page matches the code', ({}, { config }) => {
	if (['all', 'changed'].includes(config.updateSnapshots)) writeFileSync(file, page);
	expect(readFileSync(file, 'utf8')).toBe(page);
});
