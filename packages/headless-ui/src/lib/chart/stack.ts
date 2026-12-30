/**
 * How series share an axis.
 * - `none`: each starts at zero.
 * - `stacked`: each starts where the one before it ended.
 * - `percent`: stacked, and every point is scaled to the same total.
 */
export type StackMode = 'none' | 'stacked' | 'percent';

export interface Segment {
	readonly from: number;
	readonly to: number;
}

/**
 * `values[series][point]` to the span each one covers. Positive and negative values stack away
 * from zero separately. A missing value covers nothing and pushes nothing.
 */
export function stackSeries(
	values: readonly (readonly (number | null)[])[],
	mode: StackMode
): (Segment | null)[][] {
	if (mode === 'none') {
		return values.map((series) => series.map((value) => (value === null ? null : { from: 0, to: value })));
	}
	const above: number[] = [];
	const below: number[] = [];
	const totals: number[] = [];
	for (const series of values) {
		series.forEach((value, point) => {
			totals[point] = (totals[point] ?? 0) + Math.abs(value ?? 0);
		});
	}
	return values.map((series) =>
		series.map((value, point) => {
			if (value === null) return null;
			const total = totals[point] ?? 0;
			const size = mode === 'stacked' ? value : total === 0 ? 0 : value / total;
			const side = size < 0 ? below : above;
			const from = side[point] ?? 0;
			side[point] = from + size;
			return { from, to: from + size };
		})
	);
}

/** Smallest and largest end of the segments, or null when all of them are missing. */
export function extent(segments: readonly (readonly (Segment | null)[])[]): [number, number] | null {
	let min = Infinity;
	let max = -Infinity;
	for (const series of segments) {
		for (const segment of series) {
			if (segment === null) continue;
			min = Math.min(min, segment.to);
			max = Math.max(max, segment.to);
		}
	}
	return min > max ? null : [min, max];
}
