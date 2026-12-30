// Writes rules/tabs.md from the rules in the code. `pnpm rules` rewrites the page.
import { expect, test } from '@playwright/test';
import { rovingRules, selects, type TabsCause } from '../src/lib/tabs/rules.js';

const causes: Record<TabsCause, string> = {
	press: 'A click, a touch, Enter or Space',
	'key-move': 'An arrow key, Home or End reaches the tab',
	focus: 'Focus arrives another way, such as Tab or `focus()`'
};

test('rules/tabs.md matches the code', () => {
	const { entry } = rovingRules({
		orientation: 'horizontal',
		activation: 'automatic',
		ends: 'wrap',
		disabledTabs: 'skip'
	});
	const does = (yes: boolean) => (yes ? 'selects' : '');
	const page = [
		'<!-- Written by tests/tabs.rules.spec.ts. Run `pnpm rules` instead of editing. -->',
		'',
		'# Tabs',
		'',
		'What selects a tab, for each `activation`. A disabled tab is never selected by any of these.',
		'',
		'| What happens | `automatic` | `manual` |',
		'| --- | --- | --- |',
		...(Object.keys(causes) as TabsCause[]).map(
			(cause) =>
				`| ${causes[cause]} | ${does(selects.automatic[cause])} | ${does(selects.manual[cause])} |`
		),
		'',
		`Keys move as in [roving.md](roving.md), where \`orientation\` is the \`axis\`, \`disabledTabs\` is \`disabledItems\`, and \`entry\` is always \`${entry}\`: Tab enters at the selected tab.`,
		'',
		'If the selected tab is removed, no other is selected in its place. The app decides that by setting `value`.',
		''
	].join('\n');
	expect(page, 'Run `pnpm rules` to update it').toMatchSnapshot(['rules', 'tabs.md']);
});
