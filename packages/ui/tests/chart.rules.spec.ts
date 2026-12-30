// Writes headless-ui/rules/chart.md from the code. If the two differ, this test fails.
// `pnpm exec playwright test chart.rules --project=chromium --update-snapshots` rewrites the page.
// This package has no Node types, and these two lines are the only use.
// @ts-ignore
import { readFileSync, writeFileSync } from 'node:fs';
// @ts-ignore
import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';
import {
	cursorKeys,
	cursorRules,
	type CursorStatus
} from '../../headless-ui/src/lib/chart/cursor-rules.js';

const file = fileURLToPath(new URL('../../headless-ui/rules/chart.md', import.meta.url));

const table = (heads: readonly string[], rows: readonly (readonly string[])[]) =>
	[heads, heads.map(() => '---'), ...rows].map((cells) => `| ${cells.join(' | ')} |`);

const page = [
	'<!-- Written by packages/ui/tests/chart.rules.spec.ts. Do not edit by hand. -->',
	'',
	'# Active point of a chart',
	'',
	'The code is in `src/lib/chart/cursor-rules.ts`. The tooltip shows the active point.',
	'',
	...table(
		['Active because of', ...Object.keys(cursorRules.idle).map((event) => `\`${event}\``)],
		(Object.keys(cursorRules) as CursorStatus[]).map((status) => [
			status === 'idle' ? 'nothing (`idle`)' : `\`${status}\``,
			...Object.values(cursorRules[status])
		])
	),
	'',
	'Events:',
	'',
	'- `point`: the mouse, pen or finger is over a point.',
	'- `leave`: the mouse or pen left the points, or something outside the chart was pressed. Lifting a finger is not a `leave`, so a tapped value stays.',
	'- `step`: a key from the table below.',
	'- `dismiss`: Escape.',
	'',
	'Effects:',
	'',
	'- `stay`: nothing changes.',
	'- `follow`: the point under the pointer becomes active.',
	'- `resume`: the last active point, or the first one, becomes active.',
	'- `move`: Home and End go to the ends, and the arrow keys to the point beside the active one. With no active point, the arrow keys `resume`.',
	'- `clear`: no point is active.',
	'',
	'If the data gets shorter and the active point is gone, the chart is `idle`.',
	'',
	'## Keys',
	'',
	...table(
		['Points run', 'Keys'],
		Object.entries(cursorKeys).map(([axis, keys]) => [
			axis,
			Object.entries(keys)
				.map(([key, step]) => `${key}: ${step}`)
				.join(', ')
		])
	),
	'',
	'Left and right mean the same in right-to-left pages, because the chart is drawn left to right there too. Movement stops at both ends.',
	'',
	'## Escape',
	'',
	'With no active point, a chart ignores Escape. Otherwise the app chooses:',
	'',
	'- `cursor` (default): only the point is cleared. A dialog around the chart needs a second Escape.',
	'- `cursor-and-outside`: the point is cleared, and whatever is around the chart sees the key too.',
	''
].join('\n');

test('rules/chart.md matches the code', ({}, info) => {
	if (['all', 'changed'].includes(info.config.updateSnapshots)) writeFileSync(file, page);
	expect(readFileSync(file, 'utf8')).toBe(page);
});
