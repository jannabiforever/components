// Writes headless-ui/rules/radio-group.md by pressing the keys in a real browser, because some of
// them are left to it. Every browser has to give the same page. Update it with
// `pnpm test radio-group-rules --project=chromium --update-snapshots`.
// @ts-expect-error this package has no Node types
import { readFileSync, writeFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

type Start = { name: string; group: string; at?: string };

const starts: Start[] = [
	{ name: 'A chosen', group: 'chosen', at: 'a' },
	{ name: 'B chosen', group: 'chosen', at: 'b' },
	{ name: 'D chosen', group: 'chosen', at: 'd' },
	{ name: 'nothing chosen, focus on A', group: 'empty' }
];
const keys = ['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft', 'Space', 'Home', 'End'];

const state = (page: Page, group: string) =>
	page.locator(`#${group}`).evaluate((node) => {
		const focused = document.activeElement;
		const show = (element: Element | null) =>
			element?.getAttribute('aria-label')?.toUpperCase() ?? element?.textContent;
		return { focus: show(focused), chosen: show(node.querySelector(':checked')) ?? 'nothing' };
	});

async function press(page: Page, { group, at }: Start, key: string) {
	// Nothing but a new page goes back to nothing chosen.
	if (!at) await page.reload({ waitUntil: 'networkidle' });
	const radios = page.locator(`#${group}`);
	if (at) await radios.getByRole('radio', { name: at }).check();
	await radios.getByRole('radio', { name: at ?? 'a' }).focus();
	const before = await state(page, group);
	await page.keyboard.press(key);
	const after = await state(page, group);
	if (after.focus === before.focus && after.chosen === before.chosen) return '-';
	return after.focus === after.chosen
		? `chooses ${after.chosen}`
		: `focus ${after.focus}, ${after.chosen} chosen`;
}

const row = (cells: string[]) => `| ${cells.join(' | ')} |`;

test('the radio group rules page matches the browser', async ({ page }, { config }) => {
	await page.goto('/radio-group/keys', { waitUntil: 'networkidle' });
	const table: string[][] = [];
	for (const key of keys) {
		const cells = [`\`${key}\``];
		for (const start of starts) cells.push(await press(page, start, key));
		table.push(cells);
	}
	const rtl: string[][] = [];
	for (const key of ['ArrowRight', 'ArrowLeft']) {
		rtl.push([`\`${key}\``, await press(page, { name: '', group: 'rtl', at: 'b' }, key)]);
	}
	const stop = [
		['`ArrowDown` on D', await press(page, { name: '', group: 'stops', at: 'd' }, 'ArrowDown')],
		['`ArrowUp` on A', await press(page, { name: '', group: 'stops', at: 'a' }, 'ArrowUp')],
		['`ArrowDown` on A', await press(page, { name: '', group: 'stops', at: 'a' }, 'ArrowDown')]
	];

	const text = `<!-- Written by packages/ui/tests/radio-group-rules.spec.ts, which says how to update it. -->

# Radio group

These are real \`<input type="radio">\` elements, so the browser handles forms, \`required\`, Tab and Space. The arrow keys are handled here, because browsers disagree: Chromium and Firefox go round at the ends and mirror left and right in right-to-left text, and WebKit does neither.

The tables show what happened to four radios, A to D, where C is disabled. "-" means nothing changed. With \`ends: 'wrap'\`:

${[row(['Key', ...starts.map(({ name }) => name)]), row(['---', ...starts.map(() => '---')]), ...table.map(row)].join('\n')}

An arrow key always chooses as it moves. It skips disabled radios. There is no way to move without choosing.

With \`ends: 'stop'\`:

${[row(['Key', 'Result']), row(['---', '---']), ...stop.map(row)].join('\n')}

In right-to-left text, with B chosen:

${[row(['Key', 'Result']), row(['---', '---']), ...rtl.map(row)].join('\n')}

## What changes the choice

| What happens | \`value\` | \`onvaluechange\` |
| --- | --- | --- |
| The user clicks a radio or its label, or uses a key above | that option | runs |
| The user chose before the code loaded | that option | runs once it loads |
| The app sets \`value\` | what was set | - |
| The form is reset | the initial option, or \`undefined\` | - |
| The chosen radio is removed | unchanged | - |

A user can never go back to nothing chosen. So \`value\` includes \`undefined\` only for a group made without an initial option.
`;
	const file = new URL('../../headless-ui/rules/radio-group.md', import.meta.url);
	if (['all', 'changed'].includes(config.updateSnapshots)) writeFileSync(file, text);
	expect(readFileSync(file, 'utf8')).toBe(text);
});
