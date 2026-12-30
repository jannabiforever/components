// Writes rules/direction.md from the code. If the two differ, this test fails. `pnpm rules`
// rewrites the page.
import { expect, test } from '@playwright/test';
import {
	arrowSides,
	defaultDirection,
	physicalSides,
	type Direction
} from '../src/lib/direction/rules.js';

test('rules/direction.md matches the code', () => {
	const rows = (Object.keys(physicalSides) as Direction[]).map((direction) => {
		const { start, end } = physicalSides[direction];
		const { ArrowLeft, ArrowRight } = arrowSides[direction];
		return `| \`${direction}\` | ${[start, end, ArrowLeft, ArrowRight].join(' | ')} |`;
	});
	const page = [
		'<!-- Written by tests/direction.rules.spec.ts. Run `pnpm rules` instead of editing. -->',
		'',
		'# Reading direction',
		'',
		'The code is in `src/lib/direction`.',
		'',
		'| Direction | `start` is | `end` is | ArrowLeft points to | ArrowRight points to |',
		'| --- | --- | --- | --- | --- |',
		...rows,
		'',
		'## Which direction applies',
		'',
		'| Situation | `useDirection()` | `directionOf(element)` |',
		'| --- | --- | --- |',
		'| Inside a `DirectionProvider` | the nearest one | the same |',
		`| No provider | \`${defaultDirection}\` | what the browser applies |`,
		'| A `dir` attribute or CSS `direction` of your own | does not see it | sees it |',
		'| `dir="auto"` | does not see it | what the browser picked from the text |',
		'| On the server | works | needs an element, so browser only |',
		''
	].join('\n');
	expect(page, 'Run `pnpm rules` to update it').toMatchSnapshot(['rules', 'direction.md']);
});
