import { expect, test, type Page } from '@playwright/test';
import { browserEscape, type EscapeRules, type LayerKind } from '../src/lib/layers/rules.js';

// To cover a new kind of layer, add it to `LayerKind` and here, and give `Level.svelte` a button.
const kinds: readonly LayerKind[] = ['dialog', 'popover'];
const steps = ['stop', 'continue'] as const;

/** The rules said a second way, so that a mistake in the code is not repeated here. */
function expectedAfterEscape(rules: EscapeRules, stack: readonly LayerKind[]): LayerKind[] {
	const stops = stack.map((above, i) => {
		const below = stack[i - 1];
		return below !== undefined && rules[below][above] === 'stop';
	});
	return stack.slice(0, Math.max(0, stops.lastIndexOf(true)));
}

const nestings = (depth: number): LayerKind[][] =>
	depth === 0 ? [[]] : nestings(depth - 1).flatMap((rest) => kinds.map((kind) => [...rest, kind]));

const everyNesting = [
	...[1, 2, 3].flatMap(nestings),
	['dialog', 'popover', 'dialog', 'popover', 'dialog', 'popover'] as LayerKind[]
];

const everyRules = steps.flatMap((dd) =>
	steps.flatMap((dp) =>
		steps.flatMap((pd) =>
			steps.map(
				(pp): EscapeRules => ({
					dialog: { dialog: dd, popover: dp },
					popover: { dialog: pd, popover: pp }
				})
			)
		)
	)
);

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const showing = (page: Page) =>
	page.locator('h2').evaluateAll((all) => all.filter((h) => h.checkVisibility()).length);

test.describe('Escape follows the rules for every nesting', () => {
	for (const rules of everyRules) {
		const pairs = kinds.flatMap((below) =>
			kinds.map((above) => [`${below}-${above}`, rules[below][above]])
		);
		const goesOn = pairs.filter(([, step]) => step === 'continue').map(([pair]) => pair);

		test(`continues for: ${goesOn.join(', ') || 'nothing'}`, async ({ page }) => {
			const errors: Error[] = [];
			page.on('pageerror', (error) => errors.push(error));
			await page.goto(`/layers?${new URLSearchParams(pairs)}`, { waitUntil: 'networkidle' });

			for (const nesting of everyNesting) {
				for (const [i, kind] of nesting.entries()) {
					await button(page, `open ${kind} ${i + 1}`).click();
				}
				let stack: LayerKind[] = nesting;
				await expect.poll(() => showing(page), { intervals: [10] }).toBe(stack.length);

				while (stack.length > 0) {
					const left = expectedAfterEscape(rules, stack);
					await page.keyboard.press('Escape');
					const what = `${stack.join(' > ')} leaves ${left.join(' > ') || 'nothing'}`;
					await expect.poll(() => showing(page), { intervals: [10], message: what }).toBe(left.length);
					// Focus is back on what opened the lowest layer that closed.
					const opener = `open ${stack[left.length]} ${left.length + 1}`;
					await expect(button(page, opener), what).toBeFocused();
					stack = left;
				}
			}
			expect(errors).toEqual([]);
		});
	}

	test('holding Escape counts as one press', async ({ page }) => {
		await page.goto('/layers', { waitUntil: 'networkidle' });
		await button(page, 'open dialog 1').click();
		await button(page, 'open popover 2').click();
		await button(page, 'open dialog 3').click();
		await holdEscape(page);
		await page.waitForTimeout(100);
		expect(await showing(page)).toBe(2);
	});
});

async function holdEscape(page: Page) {
	for (let i = 0; i < 5; i++) await page.keyboard.down('Escape');
	await page.keyboard.up('Escape');
}

test.describe('the browser by itself', () => {
	const clicks: Record<keyof typeof browserEscape, string[]> = {
		'dialogs opened by a click each': ['open dialog 1', 'open dialog 2', 'open dialog 3'],
		'dialogs opened by one click': ['open all'],
		'dialogs, with Escape held down': ['open dialog 1', 'open dialog 2', 'open dialog 3'],
		'a dialog opened from a popover': [
			'open dialog 1',
			'open popover 2',
			'open dialog 3 from popover'
		]
	};
	const shown = (page: Page) =>
		page
			.locator('h2')
			.evaluateAll((all) => all.filter((h) => h.checkVisibility()).map((h) => h.textContent));

	for (const situation of Object.keys(clicks) as (keyof typeof browserEscape)[]) {
		const { opened, afterEscape } = browserEscape[situation];
		test(situation, async ({ page }) => {
			await page.goto('/browser-layers', { waitUntil: 'networkidle' });
			for (const name of clicks[situation]) await button(page, name).click();
			await expect.poll(() => shown(page)).toEqual(opened);
			if (situation.includes('held')) await holdEscape(page);
			else await page.keyboard.press('Escape');
			await page.waitForTimeout(100);
			expect(await shown(page)).toEqual(afterEscape);
		});
	}
});
