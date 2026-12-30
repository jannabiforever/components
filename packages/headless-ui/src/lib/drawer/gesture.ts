/** The decisions behind a drag, as plain functions of numbers. Nothing here touches the DOM. */

/** The edge of the screen the drawer is attached to. */
export type Side = 'top' | 'right' | 'bottom' | 'left';

/** How `x` and `y` turn into one direction: along `axis`, `outward` is towards the edge. */
export const sides = {
	top: { axis: 'y', outward: -1 },
	right: { axis: 'x', outward: 1 },
	bottom: { axis: 'y', outward: 1 },
	left: { axis: 'x', outward: -1 }
} as const satisfies Record<Side, { axis: 'x' | 'y'; outward: 1 | -1 }>;

/**
 * How much of the drawer shows. A percentage is of the screen along the drawer's axis. `full` is
 * all of the drawer, however big its content makes it. Nothing shows more than `full`.
 */
export type SnapPoint = 'full' | `${number}%` | `${number}px`;

/** A choice between closing and staying open. */
export type CloseOrStay = 'close' | 'stay';

/** The part of a snap point that is off the screen, for CSS. `100%` there is the drawer's size. */
export function restingCss(snap: SnapPoint, side: Side) {
	if (snap === 'full') return '0px';
	const unit = sides[side].axis === 'y' ? 'dvh' : 'dvw';
	return `(100% - min(100%, ${snap.replace('%', unit)}))`;
}

/** The value for the CSS property `translate` that moves this much of the drawer off its edge. */
export function translateCss(hidden: string, side: Side) {
	const { axis, outward } = sides[side];
	const length = `calc(${outward} * ${hidden})`;
	return axis === 'y' ? `0 ${length}` : `${length} 0`;
}

/** The same in pixels. */
export function restingPx(snap: SnapPoint, size: number, screen: number) {
	if (snap === 'full') return 0;
	const shown = snap.endsWith('%') ? (parseFloat(snap) / 100) * screen : parseFloat(snap);
	return Math.max(0, size - shown);
}

/**
 * Pixels to move before it is known who a movement is for. Less from a mouse or pen is a click. A
 * touch must be answered at its first movement, or the browser starts scrolling.
 */
export const slop = { mouse: 4, touch: 1 } as const;

export type Movement = {
	/** Pixels towards the drawer's edge. Negative is away from it. */
	readonly outward: number;
	/** Pixels along the other axis. */
	readonly across: number;
	/** The content under the pointer can still scroll the way this movement goes. */
	readonly contentCanScroll: boolean;
	/** The drawer already shows as much as its largest snap point. */
	readonly atLargest: boolean;
};

/** Whether the first movement of a held pointer is for the drawer or for its content. */
export function ownerOf({ outward, across, contentCanScroll, atLargest }: Movement) {
	if (Math.abs(across) >= Math.abs(outward)) return 'content';
	if (outward > 0) return contentCanScroll ? 'content' : 'drawer';
	return atLargest ? 'content' : 'drawer';
}

/** A place to come to rest: pixels off the screen, and what being there means. */
export type Rest<Snap extends SnapPoint> = {
	readonly hidden: number;
	readonly at: Snap | 'closed';
};

/** A drawer let go while moving is taken to go on for this long, in milliseconds. */
export const glide = 250;

/** Where a released drawer goes: the rest nearest to where it would glide to. */
export function restFor<Snap extends SnapPoint>(
	rests: readonly [Rest<Snap>, ...Rest<Snap>[]],
	hidden: number,
	/** Pixels per millisecond towards the edge. */
	velocity: number
): Rest<Snap> {
	const target = hidden + velocity * glide;
	return rests.reduce((nearest, rest) =>
		Math.abs(rest.hidden - target) < Math.abs(nearest.hidden - target) ? rest : nearest
	);
}

/** Lets the drawer be pulled a little past where it can rest, and never more than 48 pixels. */
export function withResistance(hidden: number, min: number, max: number) {
	const past = hidden < min ? hidden - min : hidden > max ? hidden - max : 0;
	if (past === 0) return hidden;
	const pulled = (Math.sign(past) * 48 * Math.abs(past)) / (Math.abs(past) + 96);
	return (past < 0 ? min : max) + pulled;
}
