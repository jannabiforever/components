export interface Scale {
	readonly min: number;
	readonly max: number;
	readonly ticks: readonly number[];
}

/** Rounds the ends out to clean steps of 1, 2 or 5, and lists the ticks between them. */
export function niceScale(min: number, max: number, targetTicks = 5): Scale {
	if (min === max) {
		// One value has no span. Zero gets 0 to 1; anything else reaches to zero.
		if (min === 0) max = 1;
		else if (min > 0) min = 0;
		else max = 0;
	}
	const rough = (max - min) / Math.max(1, targetTicks);
	const magnitude = 10 ** Math.floor(Math.log10(rough));
	const ratio = rough / magnitude;
	const step = (ratio > 5 ? 10 : ratio > 2 ? 5 : ratio > 1 ? 2 : 1) * magnitude;
	const first = Math.floor(min / step);
	const last = Math.ceil(max / step);
	const ticks = Array.from({ length: last - first + 1 }, (_, index) =>
		// Removes floating point noise such as 0.30000000000000004.
		Number(((first + index) * step).toPrecision(12))
	);
	return { min: ticks[0]!, max: ticks.at(-1)!, ticks };
}

/** Maps a value to pixels. `to` may be smaller than `from`, as on a vertical axis. */
export function project(scale: Scale, value: number, from: number, to: number): number {
	return from + ((value - scale.min) / (scale.max - scale.min)) * (to - from);
}

/** How `count` points share a length: in the middle of equal bands, or from edge to edge. */
export type Spacing = 'band' | 'edge';

export function pointCenter(spacing: Spacing, index: number, count: number, length: number): number {
	if (spacing === 'band' || count === 1) return ((index + 0.5) * length) / count;
	return (index * length) / (count - 1);
}

/** The point closest to `offset`, or null when there are no points. */
export function nearestPoint(
	spacing: Spacing,
	offset: number,
	count: number,
	length: number
): number | null {
	if (count === 0 || length <= 0) return null;
	const index =
		spacing === 'band' || count === 1
			? Math.floor((offset / length) * count)
			: Math.round((offset / length) * (count - 1));
	return Math.min(count - 1, Math.max(0, index));
}
