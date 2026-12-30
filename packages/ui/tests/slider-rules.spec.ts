// Writes headless-ui/rules/slider.md by pressing the keys in a real browser, because some of them
// are left to it. Every browser has to give the same page. Update it with
// `pnpm test slider-rules --project=chromium --update-snapshots`.
// @ts-expect-error this package has no Node types
import { readFileSync, writeFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import {
	moveThumb,
	thumbAt,
	type RangeThumb,
	type SliderCollision,
	type SliderRange
} from '../../headless-ui/src/lib/slider/rules.js';

const keys = [
	'ArrowUp',
	'ArrowDown',
	'ArrowRight',
	'ArrowLeft',
	'PageUp',
	'PageDown',
	'Home',
	'End'
];
const sliders = ['ltr horizontal', 'ltr vertical', 'rtl horizontal', 'rtl vertical'];

const row = (cells: string[]) => `| ${cells.join(' | ')} |`;
const table = (head: string[], rows: string[][]) =>
	[row(head), row(head.map(() => '---')), ...rows.map(row)].join('\n');

const moves: [string, RangeThumb, number][] = [
	['Lower to 40', 0, 40],
	['Lower to 60', 0, 60],
	['Lower to 90', 0, 90],
	['Upper to 10', 1, 10]
];
// Records, so a new collision does not compile until it is listed here.
const collisions: Record<SliderCollision, true> = { stop: true, push: true };
const show = (range: SliderRange) => range.join(' to ');

const presses: [SliderRange, number][] = [
	[[20, 60], 10],
	[[20, 60], 39],
	[[20, 60], 40],
	[[20, 60], 90],
	[[50, 50], 30],
	[[50, 50], 50],
	[[50, 50], 70],
	[[100, 100], 80],
	[[0, 0], 20]
];
const thumbs = ['lower', 'upper'];

const file = new URL('../../headless-ui/rules/slider.md', import.meta.url);

test('the slider rules page matches the code', async ({ page }, { config }) => {
	await page.goto('/slider/keys', { waitUntil: 'networkidle' });
	const keyRows: string[][] = [];
	for (const key of keys) {
		const cells = [`\`${key}\``];
		for (const name of sliders) {
			const slider = page.getByRole('slider', { name });
			await slider.fill('50');
			await slider.press(key);
			cells.push(await slider.inputValue());
		}
		keyRows.push(cells);
	}

	const text = `<!-- Written by packages/ui/tests/slider-rules.spec.ts, which says how to update it. -->

# Slider

Each thumb is a real \`<input type="range">\`, so the browser handles forms, Tab and Page Up and Page Down. The arrow keys, Home and End are handled here, because browsers disagree: WebKit does not mirror left and right in right-to-left text and swaps Home and End on a vertical slider, and left and right on a vertical slider differ between Chromium and Firefox.

## Keys

Where each key takes a slider from 50, with a scale of 0 to 100 and steps of 1. A vertical slider always has its minimum at the bottom.

${table(['Key', 'Left-to-right', 'Vertical', 'Right-to-left', 'Vertical in right-to-left'], keyRows)}

## When one thumb reaches the other

A range slider has to say which. From 20 to 60:

${table(
	['Move', ...Object.keys(collisions).map((name) => `\`${name}\``)],
	moves.map(([name, thumb, to]) => [
		name,
		...Object.keys(collisions).map((collision) =>
			show(moveThumb(collision as SliderCollision, thumb, to, thumb === 0 ? 60 : 20))
		)
	])
)}

The same rule holds for keys and the pointer. The thumbs can be at the same value, and never pass each other.

## Which thumb a press takes

The nearest one. If both are at the same value, the one that can go to where the pointer is.

${table(
	['Thumbs', 'Press at', 'Takes'],
	presses.map(([range, at]) => {
		const thumb = thumbAt(range, at, 1);
		return [
			show(range),
			String(at),
			thumb === undefined ? 'the one the drag goes towards' : `the ${thumbs[thumb]} one`
		];
	})
)}

## What changes the value

| What happens | \`value\` | Events |
| --- | --- | --- |
| The user drags, presses the track or a key | the new value | \`input\` on each change, \`change\` at the end |
| The user moved it before the code loaded | that value | - |
| The app sets \`value\` | what was set, even between two steps. The thumb shows the nearest step | - |
| The form is reset | the first value | - |
| A touch on a range slider turns out to scroll the page | what it was before the touch | \`input\` |
`;
	if (['all', 'changed'].includes(config.updateSnapshots)) writeFileSync(file, text);
	expect(readFileSync(file, 'utf8')).toBe(text);
});
