export interface Point {
	readonly x: number;
	readonly y: number;
}

/**
 * How a line goes from one point to the next. `smooth` never rises above or drops below the two
 * points it joins, so it does not show peaks that are not in the data.
 */
export type Curve = 'linear' | 'smooth' | 'step';

/**
 * What a line does where a value is missing.
 * - `gap`: it stops, and starts again at the next value.
 * - `connect`: it goes straight to the next value.
 * - `zero`: the missing value is drawn as zero.
 */
export type MissingValue = 'gap' | 'connect' | 'zero';

const round = (value: number) => Math.round(value * 100) / 100;
const at = (point: Point) => `${round(point.x)},${round(point.y)}`;

/** Splits the points into the runs that a line joins. */
export function lineRuns<P extends Point>(
	points: readonly (P | null)[],
	missing: Exclude<MissingValue, 'zero'>
): P[][] {
	const runs: P[][] = [];
	let open = false;
	for (const point of points) {
		if (point === null) {
			if (missing === 'gap') open = false;
			continue;
		}
		if (open) runs.at(-1)!.push(point);
		else runs.push([point]);
		open = true;
	}
	return runs;
}

/** Slopes for a monotone cubic (Fritsch and Carlson), given points in order of x. */
function slopes(points: readonly Point[]): number[] {
	const secants = points.slice(1).map((point, index) => {
		const before = points[index]!;
		return (point.y - before.y) / (point.x - before.x);
	});
	return points.map((_, index) => {
		const left = secants[index - 1];
		const right = secants[index];
		if (left === undefined) return right ?? 0;
		if (right === undefined) return left;
		// The harmonic mean is at most twice the flatter side, which keeps the curve in bounds.
		return left * right <= 0 ? 0 : (2 * left * right) / (left + right);
	});
}

function segments(points: readonly Point[], curve: Curve): string {
	const tangents = curve === 'smooth' ? slopes(points) : [];
	return points
		.slice(1)
		.map((point, index) => {
			const before = points[index]!;
			if (curve === 'linear') return `L${at(point)}`;
			if (curve === 'step') {
				const middle = (before.x + point.x) / 2;
				return `L${at({ x: middle, y: before.y })}L${at({ x: middle, y: point.y })}L${at(point)}`;
			}
			const third = (point.x - before.x) / 3;
			const first = { x: before.x + third, y: before.y + third * tangents[index]! };
			const second = { x: point.x - third, y: point.y - third * tangents[index + 1]! };
			return `C${at(first)} ${at(second)} ${at(point)}`;
		})
		.join('');
}

export function linePath(points: readonly Point[], curve: Curve): string {
	const [first] = points;
	return first ? `M${at(first)}${segments(points, curve)}` : '';
}

/** Fills between the line and the bottom edge under each point. */
export function areaPath(
	points: readonly (Point & { readonly base: number })[],
	curve: Curve
): string {
	const bottom = points.map(({ x, base }) => ({ x, y: base }));
	const [last] = bottom.slice(-1);
	if (!last) return '';
	// Slopes come from left to right, so the bottom is built that way and then walked back.
	return `${linePath(points, curve)}L${at(last)}${reversed(bottom, curve)}Z`;
}

function reversed(points: readonly Point[], curve: Curve): string {
	if (curve !== 'smooth') return segments([...points].reverse(), curve);
	const tangents = slopes(points);
	let path = '';
	for (let index = points.length - 1; index > 0; index--) {
		const from = points[index]!;
		const to = points[index - 1]!;
		const third = (from.x - to.x) / 3;
		const first = { x: from.x - third, y: from.y - third * tangents[index]! };
		const second = { x: to.x + third, y: to.y + third * tangents[index - 1]! };
		path += `C${at(first)} ${at(second)} ${at(to)}`;
	}
	return path;
}

/** Which end of a bar is rounded: the one away from zero. */
export type BarEnd = 'top' | 'right' | 'bottom' | 'left' | 'none';

export function barPath(
	x: number,
	y: number,
	width: number,
	height: number,
	radius: number,
	end: BarEnd
): string {
	const r = Math.min(
		radius,
		end === 'top' || end === 'bottom' ? width / 2 : width,
		end === 'left' || end === 'right' ? height / 2 : height
	);
	const topLeft = end === 'top' || end === 'left' ? r : 0;
	const topRight = end === 'top' || end === 'right' ? r : 0;
	const bottomRight = end === 'bottom' || end === 'right' ? r : 0;
	const bottomLeft = end === 'bottom' || end === 'left' ? r : 0;
	const corner = (size: number, dx: number, dy: number) =>
		size === 0 ? '' : `a${round(size)},${round(size)} 0 0 1 ${round(dx)},${round(dy)}`;
	return [
		`M${round(x + topLeft)},${round(y)}`,
		`H${round(x + width - topRight)}`,
		corner(topRight, topRight, topRight),
		`V${round(y + height - bottomRight)}`,
		corner(bottomRight, -bottomRight, bottomRight),
		`H${round(x + bottomLeft)}`,
		corner(bottomLeft, -bottomLeft, -bottomLeft),
		`V${round(y + topLeft)}`,
		corner(topLeft, topLeft, -topLeft),
		'Z'
	].join('');
}

/** A point on a circle. Turns count clockwise from the top: 0.25 is on the right. */
export function onCircle(center: Point, radius: number, turn: number): Point {
	const angle = turn * 2 * Math.PI;
	return { x: center.x + radius * Math.sin(angle), y: center.y - radius * Math.cos(angle) };
}

/** Where a point is on the circle around `center`: the inverse of `onCircle`. */
export function toPolar(center: Point, point: Point): { radius: number; turn: number } {
	const dx = point.x - center.x;
	const dy = point.y - center.y;
	const turn = Math.atan2(dx, -dy) / (2 * Math.PI);
	return { radius: Math.hypot(dx, dy), turn: turn < 0 ? turn + 1 : turn };
}

/** A slice between two turns. `inner` above zero makes a ring. */
export function arcPath(
	center: Point,
	inner: number,
	outer: number,
	from: number,
	to: number
): string {
	if (to <= from) return '';
	if (to - from >= 1) {
		// An arc that ends where it starts draws nothing, so a full circle needs two halves.
		return arcPath(center, inner, outer, from, from + 0.5) + arcPath(center, inner, outer, from + 0.5, from + 0.99999);
	}
	const large = to - from > 0.5 ? 1 : 0;
	const arc = (radius: number, sweep: 0 | 1, turn: number) =>
		`A${round(radius)},${round(radius)} 0 ${large} ${sweep} ${at(onCircle(center, radius, turn))}`;
	return [
		`M${at(onCircle(center, outer, from))}`,
		arc(outer, 1, to),
		`L${at(onCircle(center, inner, to))}`,
		inner > 0 ? arc(inner, 0, from) : '',
		'Z'
	].join('');
}

/** Each value's share of the circle, as turns. Missing, zero and negative values get none. */
export function pieTurns(values: readonly (number | null)[]): { from: number; to: number }[] {
	const sizes = values.map((value) => Math.max(0, value ?? 0));
	const total = sizes.reduce((sum, size) => sum + size, 0);
	let sum = 0;
	return sizes.map((size) => {
		const from = total === 0 ? 0 : sum / total;
		sum += size;
		return { from, to: total === 0 ? 0 : sum / total };
	});
}
