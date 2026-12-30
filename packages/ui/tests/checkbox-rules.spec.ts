// Writes headless-ui/rules/checkbox.md by using checkboxes in a real browser, because the browser
// decides most of it. Every browser has to give the same page. Update it with
// `pnpm test checkbox-rules --project=chromium --update-snapshots`.
// @ts-expect-error this package has no Node types
import { readFileSync, writeFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

const row = (cells: string[]) => `| ${cells.join(' | ')} |`;

test('the checkbox rules page matches the browser', async ({ page }, { config }) => {
	const rows: string[][] = [];
	for (const state of ['false', 'true', 'indeterminate']) {
		await page.goto('/checkbox/rules', { waitUntil: 'networkidle' });
		const box = page.getByRole('checkbox', { name: state, exact: true });
		const text = async () => `\`${(await page.locator('label', { has: box }).innerText()).trim()}\``;
		const dom = await box.evaluate((input: HTMLInputElement) => [
			`\`${input.checked}\``,
			`\`${input.indeterminate}\``,
			new FormData(input.form!).has(input.name) ? 'yes' : 'no',
			input.checkValidity() ? 'yes' : 'no'
		]);
		await box.click();
		const clicked = await text();
		await page.getByRole('button', { name: 'Reset' }).click();
		// The state follows the reset one task later.
		await page.evaluate(() => new Promise((resolve) => setTimeout(resolve, 50)));
		const reset = await text();
		await box.press('Space');
		expect(await text()).toBe(clicked);
		rows.push([`\`${state}\``, ...dom, clicked, reset]);
	}

	const text = `<!-- Written by packages/ui/tests/checkbox-rules.spec.ts, which says how to update it. -->

# Checkbox

This is a real \`<input type="checkbox">\`, so the browser handles the mouse, Space, the form and \`required\`. The DOM keeps two flags, \`checked\` and \`indeterminate\`. Here one \`checked\` prop sets both.

${[
	row(['`checked` here', 'DOM `checked`', 'DOM `indeterminate`', 'Sent with the form', 'Passes `required`', 'After a click or Space', 'Then after a form reset']),
	row(Array(7).fill('---')),
	...rows.map(row)
].join('\n')}

- A click on an indeterminate checkbox always checks it. A user can never make one indeterminate, so \`oncheckedchange\` only gives \`true\` or \`false\`.
- A form cannot tell indeterminate from unchecked. Neither is sent.
- A reset goes back to \`defaultChecked\`, or else to the state the checkbox started with. The browser alone would leave \`indeterminate\` as it was.

## What changes the state

| What happens | \`checked\` | \`oncheckedchange\` |
| --- | --- | --- |
| The user clicks the checkbox or its label, or presses Space | as in the table | runs |
| The user clicked before the code loaded | what the user chose | runs once it loads |
| The app sets \`checked\` | what was set | - |
| The form is reset | \`defaultChecked\`, or the first state | - |
`;
	const file = new URL('../../headless-ui/rules/checkbox.md', import.meta.url);
	if (['all', 'changed'].includes(config.updateSnapshots)) writeFileSync(file, text);
	expect(readFileSync(file, 'utf8')).toBe(text);
});
