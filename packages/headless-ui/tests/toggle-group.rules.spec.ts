// Writes rules/toggle-group.md by running the rules. `pnpm rules` rewrites the page.
import { expect, test } from '@playwright/test';
import { modes, rovingRules } from '../src/lib/toggle-group/rules.js';

type Item = 'A' | 'B';

test('rules/toggle-group.md matches the code', () => {
	const { entry } = rovingRules({ orientation: 'horizontal', ends: 'wrap', disabledItems: 'skip' });
	const show = (state: Item | undefined | readonly Item[]) =>
		(typeof state === 'object' ? state.join(', ') : state) || 'none';
	const { one, optional, many } = modes;
	const rows = [
		['`useOne`', 'exactly one', one.press<Item>('A', 'B'), one.press<Item>('A', 'A')],
		['`useOptional`', 'one or none', optional.press<Item>('A', 'B'), optional.press<Item>('A', 'A')],
		['`useMany`', 'any number', many.press<Item>(['A'], 'B'), many.press<Item>(['A'], 'A')]
	] as const;

	const page = [
		'<!-- Written by tests/toggle-group.rules.spec.ts. Run `pnpm rules` instead of editing. -->',
		'',
		'# Toggle group',
		'',
		'What is on after a press, when A was on before. A press is a click, a touch, Enter or Space.',
		'',
		'| Made with | Items on | Press B, which is off | Press A, which is on |',
		'| --- | --- | --- | --- |',
		...rows.map(([name, count, off, on]) => `| ${name} | ${count} | ${show(off)} | ${show(on)} |`),
		'',
		'A press on a disabled item does nothing. Moving with the arrow keys turns nothing on or off.',
		'',
		`Keys move as in [roving.md](roving.md), where \`orientation\` is the \`axis\`, and \`entry\` is always \`${entry}\`: Tab returns to the item that last had focus. Before any had it, Tab enters at the first item that is on, or else at the first item.`,
		''
	].join('\n');
	expect(page, 'Run `pnpm rules` to update it').toMatchSnapshot(['rules', 'toggle-group.md']);
});
