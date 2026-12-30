// Writes headless-ui's resizable/RULES.md by running the rules, so the page shows what the code does.
// `pnpm test resizable-rules --project=chromium --update-snapshots` rewrites it.
// @ts-expect-error this package has no Node types
import { readFileSync, writeFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import {
	handleKeys,
	layoutOf,
	moveHandle,
	type MeasuredPanel
} from '../../headless-ui/src/lib/resizable/rules.js';

const panel = (size: number, more: Partial<MeasuredPanel> = {}): MeasuredPanel => ({
	size,
	min: 100,
	max: Infinity,
	collapseTo: undefined,
	collapsed: false,
	...more
});
const sizes = (panels: readonly MeasuredPanel[]) => panels.map(({ size }) => size);
const show = (panels: readonly MeasuredPanel[]) =>
	panels.map(({ size, collapsed }) => (collapsed ? `${size} (collapsed)` : size)).join(', ');

const open = [panel(300, { collapseTo: 0 }), panel(300), panel(300)];
const closed = [panel(0, { collapseTo: 0, collapsed: true }), panel(600), panel(300)];
const cases: [string, MeasuredPanel[], number, number, 'nearest' | 'next'][] = [
	['drag', open, 1, -100, 'nearest'],
	['drag to the minimum', open, 1, -200, 'nearest'],
	['drag past it, nearer to the minimum', open, 1, -249, 'nearest'],
	['drag past it, nearer to collapsed', open, 1, -251, 'nearest'],
	['drag that pushes the next panel', open, 1, 250, 'nearest'],
	['drag past every minimum', open, 1, 900, 'nearest'],
	['drag the second handle, which never collapses the first panel', open, 2, -900, 'nearest'],
	['drag open, nearer to collapsed', closed, 1, 49, 'nearest'],
	['drag open, nearer to the minimum', closed, 1, 51, 'nearest'],
	['arrow key at the minimum', [panel(100, { collapseTo: 0 }), panel(800)], 1, -45, 'next'],
	['arrow key while collapsed', closed, 1, 45, 'next'],
	['drag to a maximum of 350', [panel(300, { max: 350 }), panel(600)], 1, 200, 'nearest']
];

test('RULES.md matches the code', () => {
	const move = {
		shrink: 'smaller by a step',
		grow: 'larger by a step',
		smallest: 'as small as it can be',
		largest: 'as large as it can be',
		toggle: 'collapses, or opens to its last size'
	};
	const keys = Object.keys({ ...handleKeys.horizontal.ltr, ...handleKeys.vertical.ltr });
	const cell = (map: Readonly<Record<string, keyof typeof move>>, key: string) =>
		map[key] ? move[map[key]] : '-';
	const page = [
		'<!-- Written by packages/ui/tests/resizable-rules.spec.ts, which says how to update it. -->',
		'',
		'# Resizable rules',
		'',
		'## Keys on a handle',
		'',
		'What happens to the panel before the handle. "-" is left to the browser.',
		'',
		'| Key | Horizontal | Horizontal, right to left | Vertical |',
		'| --- | --- | --- | --- |',
		...keys.map(
			(key) =>
				`| ${key} | ${cell(handleKeys.horizontal.ltr, key)} | ${cell(handleKeys.horizontal.rtl, key)} | ${cell(handleKeys.vertical.ltr, key)} |`
		),
		'',
		'If the panel before the handle cannot collapse, Enter works on the one after it. If neither can, it does nothing.',
		'',
		'## Where a handle goes',
		'',
		'The handle goes to the allowed place nearest to the pointer. An arrow key always goes to another place if there is one. The panels nearest to the handle change first. Only the two beside it collapse or open.',
		'',
		'Each panel here has a minimum of 100, and the first can collapse to 0.',
		'',
		'| What | Sizes before | Handle after panel | Moved by | Sizes after |',
		'| --- | --- | --- | --- | --- |',
		...cases.map(
			([what, panels, handle, by, to]) =>
				`| ${what} | ${show(panels)} | ${handle} | ${by} | ${show(moveHandle(panels, handle, by, to))} |`
		),
		'',
		'## When the group changes size',
		'',
		'| Sizes | In 1000 | In 500 |',
		'| --- | --- | --- |',
		...([['25%', '75%'], ['200px', '100%'], ['200px', '50%', '50%']] as const).map(
			(given) =>
				`| ${given.join(', ')} | ${layoutOf(given, 1000).join(', ')} | ${layoutOf(given, 500).join(', ')} |`
		),
		'',
		'The browser then applies each minimum and maximum. A px panel gets smaller only if the others are at their minimum, and larger only if they cannot fill the group.',
		''
	].join('\n');

	const file = new URL('../../headless-ui/src/lib/resizable/RULES.md', import.meta.url);
	if (['all', 'changed'].includes(test.info().config.updateSnapshots)) writeFileSync(file, page);
	expect(readFileSync(file, 'utf8')).toBe(page);
});

test('a move never changes the total or breaks a limit', () => {
	let seed = 1;
	const random = (max: number) => (seed = (seed * 48271) % 2147483647) % (max + 1);
	for (let round = 0; round < 5000; round++) {
		const panels = Array.from({ length: 2 + random(3) }, () => {
			const min = random(200);
			const collapseTo = random(1) ? random(min) : undefined;
			const collapsed = collapseTo !== undefined && random(2) === 0;
			const max = random(1) ? Infinity : min + random(400);
			const size = collapsed ? collapseTo : Math.min(min + random(300), max);
			return { size, min, max, collapseTo, collapsed };
		});
		const total = sizes(panels).reduce((sum, size) => sum + size, 0);
		const by = random(1600) - 800;
		for (const to of ['nearest', 'next'] as const) {
			const next = moveHandle(panels, 1 + random(panels.length - 2), by, to);
			const kept = Math.abs(sizes(next).reduce((sum, size) => sum + size, 0) - total) < 0.001;
			const allowed = next.every(({ size, min, max, collapsed, collapseTo }) =>
				collapsed ? size === collapseTo : size >= min && size <= max
			);
			if (!kept || !allowed) throw new Error(JSON.stringify({ panels, by, to, next }));
		}
	}
});
