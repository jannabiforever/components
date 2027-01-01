// Writes headless-ui/rules/native-fields.md by using the fields in a real browser, because the browser
// decides most of it. Every browser has to give the same page. Update it with
// `pnpm test native-fields-rules --project=chromium --update-snapshots`.
// @ts-expect-error this package has no Node types
import { readFileSync, writeFileSync } from 'node:fs';
import { expect, test, type Locator, type Page } from '@playwright/test';

const row = (cells: readonly string[]) => `| ${cells.join(' | ')} |`;
const code = (text: string) => (text === '-' ? text : `\`${text}\``);

interface Case {
	readonly name: string;
	/** What the field is given. */
	readonly given: string;
	readonly change: (field: Locator) => Promise<unknown>;
	/** Missing where a user cannot empty it. */
	readonly empty?: (field: Locator) => Promise<unknown>;
}

const text = (name: string, value: string, other: string, typed: string): Case[] =>
	Object.entries({
		nothing: '-',
		value: `value=${value}`,
		default: `defaultValue=${other}`,
		both: `value=${value} defaultValue=${other}`
	}).map(([start, given]) => ({
		name: `${name} ${start}`,
		given,
		change: (field) => field.fill(typed),
		empty: (field) => field.fill('')
	}));
const select = (start: string, given: string): Case => ({
	name: `NativeSelect ${start}`,
	given,
	change: (field) => field.selectOption('other')
});
const cases: Case[] = [
	...text('Input', '"first"', '"default"', 'typed'),
	...text('Textarea', '"first"', '"default"', 'typed'),
	...text('NumberInput', '1', '5', '7'),
	select('nothing', '-'),
	select('value', 'value="first"'),
	{
		name: 'FileInput nothing',
		given: '-',
		change: (field) =>
			field.setInputFiles([new URL('../src/lib/tokens.css', import.meta.url).pathname]),
		empty: (field) => field.setInputFiles([])
	}
];

/** What the app has for each case: at the start, changed, emptied, and after a reset. */
async function use(page: Page, url: string) {
	await page.goto(url, { waitUntil: 'networkidle' });
	const reset = async () => {
		await page.getByRole('button', { name: 'Reset' }).click();
		// The value follows the reset one task later.
		await page.evaluate(() => new Promise((resolve) => setTimeout(resolve, 50)));
	};
	const results: Record<'start' | 'changed' | 'emptied' | 'reset', string>[] = [];
	const lineOf = (name: string) => page.locator(`[data-case="${name}"]`);
	// Read first, because a reset changes every field.
	const starts = new Map<string, string>();
	for (const { name } of cases) starts.set(name, await lineOf(name).locator('output').innerText());
	for (const { name, change, empty } of cases) {
		const line = lineOf(name);
		const field = line.locator('input, textarea, select');
		const value = () => line.locator('output').innerText();
		await change(field);
		const changed = await value();
		await reset();
		const afterReset = await value();
		await empty?.(field);
		const emptied = empty ? await value() : '-';
		await reset();
		// A reset does not depend on what was there.
		expect(await value(), name).toBe(afterReset);
		results.push({ start: starts.get(name)!, changed, emptied, reset: afterReset });
	}
	return results;
}

test('the native fields rules page matches the browser', async ({ page }, { config }) => {
	const server = await use(page, '/native-fields/rules');
	const late = await use(page, '/native-fields/rules?late');
	const rows = cases.map(({ name, given }, index) => {
		const [a, b] = [server[index]!, late[index]!];
		const cells = (['start', 'changed', 'emptied', 'reset'] as const).map((when) =>
			a[when] === b[when] ? code(a[when]) : `${code(a[when])}, or ${code(b[when])} if added in the browser`
		);
		return [name.split(' ')[0]!, code(given), ...cells];
	});

	const text = `<!-- Written by packages/ui/tests/native-fields-rules.spec.ts, which says how to update it. -->

# Input, NumberInput, FileInput, Textarea and NativeSelect

These are the browser's own elements, so it handles typing, choosing, the form and validation. Each cell is the \`value\` that the app has, or \`files\` for FileInput. Some depend on whether the field was in the HTML from the server or added later in the browser.

${[
	row(['', 'Given', 'At the start', 'After a change', 'After emptying it', 'After a form reset']),
	row(Array(6).fill('---')),
	...rows.map(row)
].join('\n')}

- A reset goes back to \`defaultValue\`. Without it, the browser goes back to what is in the HTML, which has the first \`value\` of an Input or NumberInput only if the server wrote it. So pass \`defaultValue\` to any field that a form can reset.
- NativeSelect has no \`defaultValue\`. It always goes back to the \`value\` that it started with.
- \`undefined\` is a field that nobody has used. An emptied one has \`""\`, or \`null\` for a number.
- A user cannot empty a NativeSelect, as its placeholder cannot be chosen.
- \`onvaluechange\` of NativeSelect runs when the user chooses. A reset, or the app setting \`value\`, does not run it. The others have the browser's own \`oninput\` and \`onchange\`.
`;
	const file = new URL('../../headless-ui/rules/native-fields.md', import.meta.url);
	if (['all', 'changed'].includes(config.updateSnapshots)) writeFileSync(file, text);
	expect(readFileSync(file, 'utf8')).toBe(text);
});
