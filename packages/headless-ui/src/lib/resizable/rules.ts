/**
 * How panels share a group, and how far a handle can go. Nothing here touches the DOM. `RULES.md` is
 * written by running these.
 */
import type { Direction } from '../direction/rules.js';

/**
 * The unit also says what happens when the group itself changes size. A `px` panel keeps its pixels.
 * The `%` panels share the rest, each keeping its part of it.
 */
export type PanelSize = `${number}%` | `${number}px`;

export type ResizableOrientation = 'horizontal' | 'vertical';

/** What a handle does when it is pushed past the smallest size of the panel beside it. */
export type BelowMin =
	| 'stop'
	/** Snaps to this size, such as `0px`, once that is nearer than the minimum. */
	| { readonly collapseTo: PanelSize };

export type HandleMove = 'shrink' | 'grow' | 'smallest' | 'largest' | 'toggle';

const ends = { Home: 'smallest', End: 'largest', Enter: 'toggle' } as const;
const vertical = { ArrowUp: 'shrink', ArrowDown: 'grow', ...ends } as const;

/** What each key does to the panel before the handle. Other keys are left to the browser. */
export const handleKeys = {
	horizontal: {
		ltr: { ArrowLeft: 'shrink', ArrowRight: 'grow', ...ends },
		rtl: { ArrowLeft: 'grow', ArrowRight: 'shrink', ...ends }
	},
	vertical: { ltr: vertical, rtl: vertical }
} as const satisfies Record<
	ResizableOrientation,
	Record<Direction, Readonly<Record<string, HandleMove>>>
>;

export function moveForKey(
	orientation: ResizableOrientation,
	direction: Direction,
	key: string
): HandleMove | undefined {
	const keys: Readonly<Record<string, HandleMove>> = handleKeys[orientation][direction];
	return Object.hasOwn(keys, key) ? keys[key] : undefined;
}

export function toPixels(size: PanelSize, group: number): number {
	return size.endsWith('%') ? (parseFloat(size) / 100) * group : parseFloat(size);
}

export type PanelStyleOptions = {
	readonly size: PanelSize;
	readonly minSize: PanelSize;
	readonly maxSize: PanelSize | undefined;
	/** The size it is collapsed to, or `undefined` while it is open. */
	readonly collapsedTo: PanelSize | undefined;
};

/**
 * The browser lays the panels out from this alone, so the server's HTML already has the final layout
 * and a group that changes size needs no script.
 */
export function panelStyle(
	orientation: ResizableOrientation,
	{ size, minSize, maxSize, collapsedTo }: PanelStyleOptions
): string {
	const side = orientation === 'horizontal' ? 'width' : 'height';
	const limits = (min: string, max: string) =>
		`box-sizing: border-box; min-${side}: ${min}; max-${side}: ${max}`;
	if (collapsedTo) return `flex: 0 0 ${collapsedTo}; ${limits('0', 'none')}`;
	const amount = parseFloat(size);
	// The % panels grow so much faster that a px panel only grows when they cannot fill the group.
	const flex = size.endsWith('%')
		? `${Math.max(amount, 0.01) * 100_000} 1 0px`
		: `${amount} 1 ${size}`;
	return `flex: ${flex}; ${limits(minSize, maxSize ?? 'none')}`;
}

/** The pixels each size gets in `room`, before any minimum or maximum. */
export function layoutOf(sizes: readonly PanelSize[], room: number): number[] {
	const sum = (unit: string) =>
		sizes.reduce((total, size) => total + (size.endsWith(unit) ? parseFloat(size) : 0), 0);
	const rest = Math.max(room - sum('px'), 0);
	const shares = sum('%') || 1;
	return sizes.map((size) =>
		size.endsWith('%') ? (parseFloat(size) / shares) * rest : parseFloat(size)
	);
}

/** One panel, measured in pixels. */
export type MeasuredPanel = {
	readonly size: number;
	readonly min: number;
	readonly max: number;
	/** The size it collapses to, or `undefined` if it stops at `min`. */
	readonly collapseTo: number | undefined;
	readonly collapsed: boolean;
};

/**
 * Moves the handle that has `handle` panels before it by `by` pixels: positive makes the panel before
 * it larger. The panels on one side shrink and those on the other grow by the same amount, nearest
 * to the handle first, each passing on what it cannot take. Only the two panels beside the handle
 * collapse or open.
 *
 * The handle goes to the allowed place nearest to `by`. With `next` it never stays where it is if
 * there is another place that way, so an arrow key can cross a gap wider than its step.
 */
export function moveHandle(
	panels: readonly MeasuredPanel[],
	handle: number,
	by: number,
	to: 'nearest' | 'next'
): MeasuredPanel[] {
	const before = panels.map((_, index) => index).slice(0, handle).reverse();
	const after = panels.map((_, index) => index).slice(handle);
	const [shrinking, growing] = by < 0 ? [before, after] : [after, before];
	const wanted = Math.abs(by);

	// Less than half a pixel is measuring noise, not a move.
	const least = to === 'next' ? 0.5 : 0;
	let distance = 0;
	let best = Infinity;
	for (const [shrinkFrom, shrinkTo] of shrinkPlaces(panels, shrinking)) {
		for (const [growFrom, growTo] of growPlaces(panels, growing)) {
			const from = Math.max(shrinkFrom, growFrom, least);
			const until = Math.min(shrinkTo, growTo);
			if (from > until) continue;
			const place = Math.min(Math.max(wanted, from), until);
			if (Math.abs(place - wanted) >= best) continue;
			best = Math.abs(place - wanted);
			distance = place;
		}
	}

	const next = [...panels];
	if (distance === 0) return next;
	let left = distance;
	for (const [order, index] of shrinking.entries()) {
		const panel = panels[index]!;
		if (panel.collapsed) continue;
		const { size, collapseTo } = panel;
		if (order === 0 && collapseTo !== undefined && left >= size - collapseTo) {
			next[index] = { ...panel, size: collapseTo, collapsed: true };
			left -= size - collapseTo;
		} else {
			const taken = Math.min(left, roomToShrink(panel));
			next[index] = { ...panel, size: size - taken };
			left -= taken;
		}
	}
	left = distance;
	for (const [order, index] of growing.entries()) {
		const panel = panels[index]!;
		if (panel.collapsed && order > 0) continue;
		const taken = Math.min(left, roomToGrow(panel));
		next[index] = { ...panel, size: panel.size + taken, collapsed: false };
		left -= taken;
	}
	return next;
}

const roomToShrink = ({ size, min }: MeasuredPanel) => Math.max(size - min, 0);
const roomToGrow = ({ size, max }: MeasuredPanel) => Math.max(max - size, 0);

/** Distances from and to, both allowed, and everything between. */
type Places = [from: number, to: number][];

function shrinkPlaces(panels: readonly MeasuredPanel[], order: readonly number[]): Places {
	const places: Places = [];
	let passed = 0;
	for (const [position, index] of order.entries()) {
		const panel = panels[index]!;
		const room = panel.collapsed ? 0 : roomToShrink(panel);
		places.push([passed, passed + room]);
		passed += room;
		if (position === 0 && !panel.collapsed && panel.collapseTo !== undefined) {
			passed = panel.size - panel.collapseTo;
			places.push([passed, passed]);
		}
	}
	return places;
}

function growPlaces(panels: readonly MeasuredPanel[], order: readonly number[]): Places {
	const places: Places = [[0, 0]];
	let passed = 0;
	for (const [position, index] of order.entries()) {
		const panel = panels[index]!;
		if (panel.collapsed && position > 0) continue;
		const room = roomToGrow(panel);
		places.push([passed + (panel.collapsed ? panel.min - panel.size : 0), passed + room]);
		passed += room;
	}
	return places;
}
