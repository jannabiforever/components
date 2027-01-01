// Writes headless-ui/rules/switch.md by using switches in a real browser. Every browser has to give
// the same page. Update it with `pnpm test switch-rules --project=chromium --update-snapshots`.
// @ts-expect-error this package has no Node types
import { readFileSync, writeFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { starts } from '../src/routes/switch/rules/starts.js';

const row = (cells: string[]) => `| ${cells.join(' | ')} |`;
const given = (value: boolean | undefined) => (value === undefined ? '-' : `\`${value}\``);

test('the switch rules page matches the browser', async ({ page }, { config }) => {
	await page.goto('/switch/rules', { waitUntil: 'networkidle' });
	const calls = page.getByTestId('calls');
	const rows: string[][] = [];
	for (const [index, start] of starts.entries()) {
		const line = page.locator('p').filter({ has: page.locator(`[name=s${index}]`) });
		const box = line.getByRole('switch');
		/** What the DOM has, after checking that the app and the form have the same. */
		const state = async () => {
			const dom = await box.evaluate((input: HTMLInputElement) => ({
				checked: input.checked,
				sent: new FormData(input.form!).has(input.name),
				valid: input.checkValidity()
			}));
			expect(dom).toEqual({ checked: dom.checked, sent: dom.checked, valid: dom.checked });
			await expect(line.locator('output')).toHaveText(String(dom.checked));
			return dom.checked;
		};
		const reset = async () => {
			await page.getByRole('button', { name: 'Reset' }).click();
			// The state follows the reset one task later.
			await page.evaluate(() => new Promise((resolve) => setTimeout(resolve, 50)));
			return state();
		};

		const first = await box.isChecked();
		const before = await calls.innerText();
		await box.click();
		const clicked = await state();
		expect(clicked).toBe(!first);
		await expect(calls).toHaveText(`${before} ${clicked}`.trim());
		const afterReset = await reset();
		// From the other state too: a reset does not depend on where it was.
		if (afterReset !== first) await box.press('Space');
		expect(await reset()).toBe(afterReset);

		const told = await calls.innerText();
		await line.getByRole('button', { name: 'Set' }).click();
		expect(await state()).toBe(!afterReset);
		expect(await reset()).toBe(afterReset);
		await expect(calls).toHaveText(told);

		rows.push([given(start.checked), given(start.defaultChecked), ...[first, clicked, afterReset].map(given)]);
	}

	const text = `<!-- Written by packages/ui/tests/switch-rules.spec.ts, which says how to update it. -->

# Switch

This is a real \`<input type="checkbox" role="switch">\`, and it follows the same rules as [Checkbox](checkbox.md), with two states instead of three. While on, the form sends it and \`required\` passes. While off, neither.

${[
	row(['\`checked\` given', '\`defaultChecked\` given', 'Starts as', 'After a click or Space', 'Then after a form reset']),
	row(Array(5).fill('---')),
	...rows.map(row)
].join('\n')}

A reset goes back to \`defaultChecked\`, or else to the state the switch started with.

## What changes the state

| What happens | \`checked\` | \`oncheckedchange\` |
| --- | --- | --- |
| The user clicks the switch or its label, or presses Space | the other one | runs |
| The user clicked before the code loaded | what the user chose | runs once it loads |
| The app sets \`checked\` | what was set | - |
| The form is reset | \`defaultChecked\`, or the first state | - |
`;
	const file = new URL('../../headless-ui/rules/switch.md', import.meta.url);
	if (['all', 'changed'].includes(config.updateSnapshots)) writeFileSync(file, text);
	expect(readFileSync(file, 'utf8')).toBe(text);
});
