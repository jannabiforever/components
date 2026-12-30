// The drawing logic, without a browser.
import { expect, test } from '@playwright/test';
import { nextCursor, stepForKey } from '../../headless-ui/src/lib/chart/cursor-rules.js';
import {
	arcPath,
	linePath,
	lineRuns,
	onCircle,
	pieTurns,
	toPolar
} from '../../headless-ui/src/lib/chart/paths.js';
import { nearestPoint, niceScale, pointCenter } from '../../headless-ui/src/lib/chart/scale.js';
import { extent, stackSeries } from '../../headless-ui/src/lib/chart/stack.js';

test('ticks are clean numbers that cover the data', () => {
	expect(niceScale(0, 305).ticks).toEqual([0, 100, 200, 300, 400]);
	expect(niceScale(0, 0.7).ticks).toEqual([0, 0.2, 0.4, 0.6, 0.8]);
	expect(niceScale(-6, 23).ticks).toEqual([-10, 0, 10, 20, 30]);
	expect(niceScale(0, 0).ticks).toEqual([0, 0.2, 0.4, 0.6, 0.8, 1]);
	expect(niceScale(7, 7)).toMatchObject({ min: 0, max: 8 });
	expect(niceScale(-7, -7)).toMatchObject({ min: -8, max: 0 });
	for (const [min, max] of [[1e-9, 3e-9], [-1e12, 7e13], [99, 101]] as const) {
		const scale = niceScale(min, max);
		expect(scale.min).toBeLessThanOrEqual(min);
		expect(scale.max).toBeGreaterThanOrEqual(max);
		expect(scale.ticks.length).toBeLessThanOrEqual(8);
	}
});

test('negative and positive values stack apart, and a missing one pushes nothing', () => {
	expect(stackSeries([[2], [null], [-3], [4], [-1]], 'stacked').map(([segment]) => segment)).toEqual([
		{ from: 0, to: 2 },
		null,
		{ from: 0, to: -3 },
		{ from: 2, to: 6 },
		{ from: -3, to: -4 }
	]);
});

test('percent stacks reach the same total, and a total of zero does not divide', () => {
	const stacked = stackSeries([[1, 0], [3, 0]], 'percent');
	expect(stacked[1]).toEqual([{ from: 0.25, to: 1 }, { from: 0, to: 0 }]);
	expect(extent([[null]])).toBeNull();
});

test('a line breaks or connects at a missing value', () => {
	const [a, b, c] = [0, 1, 2].map((x) => ({ x, y: 0 })) as [any, any, any];
	expect(lineRuns([a, null, b, c, null], 'gap')).toEqual([[a], [b, c]]);
	expect(lineRuns([a, null, b, c, null], 'connect')).toEqual([[a, b, c]]);
	expect(linePath([], 'smooth')).toBe('');
});

test('a smooth line stays between the values it joins', () => {
	const values = [0, 100, 100, 2, 0, 90, 91];
	const path = linePath(values.map((y, x) => ({ x: x * 10, y })), 'smooth');
	const curves = path.split('C').slice(1).map((part) => part.split(' ').map((pair) => Number(pair.split(',')[1])));
	curves.forEach(([first = NaN, second = NaN], index) => {
		const low = Math.min(values[index]!, values[index + 1]!);
		const high = Math.max(values[index]!, values[index + 1]!);
		for (const y of [first, second]) {
			expect(y).toBeGreaterThanOrEqual(low);
			expect(y).toBeLessThanOrEqual(high);
		}
	});
	expect(curves).toHaveLength(6);
});

test('circles: turns, shares and full rings', () => {
	const center = { x: 50, y: 50 };
	for (const turn of [0, 0.2, 0.5, 0.9]) {
		expect(toPolar(center, onCircle(center, 10, turn)).turn).toBeCloseTo(turn);
	}
	expect(pieTurns([1, null, -5, 3])).toEqual([
		{ from: 0, to: 0.25 },
		{ from: 0.25, to: 0.25 },
		{ from: 0.25, to: 0.25 },
		{ from: 0.25, to: 1 }
	]);
	expect(pieTurns([0])).toEqual([{ from: 0, to: 0 }]);
	expect(arcPath(center, 0, 10, 0, 1).match(/M/g)).toHaveLength(2);
});

test('the nearest point is the one whose center is closest', () => {
	for (const spacing of ['band', 'edge'] as const) {
		for (const count of [1, 2, 7]) {
			for (let index = 0; index < count; index++) {
				expect(nearestPoint(spacing, pointCenter(spacing, index, count, 300), count, 300)).toBe(index);
			}
			expect(nearestPoint(spacing, -50, count, 300)).toBe(0);
			expect(nearestPoint(spacing, 999, count, 300)).toBe(count - 1);
		}
	}
	expect(nearestPoint('band', 10, 0, 300)).toBeNull();
});

test('the cursor survives data that got shorter or empty', () => {
	const state = { status: 'keyboard', index: 5 } as const;
	expect(nextCursor(state, { type: 'step', step: 'previous' }, 3)).toEqual({ status: 'keyboard', index: 2 });
	// Focus normally leaves a pointed-at point alone, but this one is gone.
	expect(nextCursor({ status: 'pointer', index: 5 }, { type: 'focus' }, 1)).toEqual({ status: 'keyboard', index: 0 });
	expect(nextCursor(state, { type: 'step', step: 'next' }, 0)).toEqual({ status: 'idle', last: 5 });
	expect(nextCursor({ status: 'idle', last: null }, { type: 'step', step: 'next' }, 3)).toEqual({
		status: 'keyboard',
		index: 0
	});
	expect(stepForKey('horizontal', 'toString')).toBeUndefined();
});
