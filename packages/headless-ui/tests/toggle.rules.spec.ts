// Writes rules/toggle.md by running the rule. `pnpm rules` rewrites the page.
import { expect, test } from '@playwright/test';
import { nextOn } from '../src/lib/toggle/rules.js';

test('rules/toggle.md matches the code', () => {
	const show = (on: boolean) => (on ? 'on' : 'off');
	const page = [
		'<!-- Written by tests/toggle.rules.spec.ts. Run `pnpm rules` instead of editing. -->',
		'',
		'# Toggle',
		'',
		'| Before | After a press | After a press while disabled |',
		'| --- | --- | --- |',
		...[false, true].map((on) => `| ${show(on)} | ${show(nextOn(on))} | ${show(on)} |`),
		'',
		'A press is a click, a touch, Enter or Space. [RULES.md](../RULES.md) shows what counts as one. Holding the button down, or letting go outside it, changes nothing.',
		'',
		'`on` changes first, and `onpress` runs after it. With `bind:on={get, set}`, the change only happens if `set` makes it.',
		''
	].join('\n');
	expect(page, 'Run `pnpm rules` to update it').toMatchSnapshot(['rules', 'toggle.md']);
});
