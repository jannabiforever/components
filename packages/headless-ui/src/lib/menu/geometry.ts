export type Point = { readonly x: number; readonly y: number };
export type Box = {
	readonly left: number;
	readonly top: number;
	readonly right: number;
	readonly bottom: number;
};

/**
 * Whether a pointer that left an item at `from` is on its way to that item's submenu, so that the
 * items it crosses should not take over. It is, inside the triangle from there to the near side.
 */
export function isHeadingTo(submenu: Box, from: Point, now: Point): boolean {
	const toRight = submenu.left + submenu.right > from.x * 2;
	const x = toRight ? submenu.left : submenu.right;
	const progress = (now.x - from.x) / (x - from.x);
	if (!(progress > 0 && progress <= 1)) return false;
	const top = from.y + (submenu.top - from.y) * progress;
	const bottom = from.y + (submenu.bottom - from.y) * progress;
	return now.y >= top && now.y <= bottom;
}

export type Side = 'top' | 'bottom' | 'left' | 'right';
export type Align = 'start' | 'center' | 'end';
export type Placement = { readonly side: Side; readonly align: Align };

/**
 * Where a box of `size` goes beside `anchor`. It takes the other side if only that one has room, or
 * if neither has and that one has more, and then slides
 * to stay on screen.
 */
export function place(
	anchor: Box,
	size: { readonly width: number; readonly height: number },
	screen: { readonly width: number; readonly height: number },
	{ side, align }: Placement,
	gap: number
): Point & { readonly side: Side } {
	const room = {
		top: anchor.top - gap,
		bottom: screen.height - anchor.bottom - gap,
		left: anchor.left - gap,
		right: screen.width - anchor.right - gap
	};
	const vertical = side === 'top' || side === 'bottom';
	const opposite = ({ top: 'bottom', bottom: 'top', left: 'right', right: 'left' } as const)[side];
	const needed = vertical ? size.height : size.width;
	const at = room[side] < needed && room[opposite] > room[side] ? opposite : side;

	const keepOn = (start: number, length: number, limit: number) =>
		Math.max(0, Math.min(start, limit - length));
	const along = (start: number, end: number, length: number) =>
		({ start, center: (start + end - length) / 2, end: end - length })[align];
	// When neither side has room, this covers part of the anchor instead of leaving the screen.
	const beside = {
		top: anchor.top - gap - size.height,
		bottom: anchor.bottom + gap,
		left: anchor.left - gap - size.width,
		right: anchor.right + gap
	}[at];
	return {
		side: at,
		x: keepOn(
			vertical ? along(anchor.left, anchor.right, size.width) : beside,
			size.width,
			screen.width
		),
		y: keepOn(
			vertical ? beside : along(anchor.top, anchor.bottom, size.height),
			size.height,
			screen.height
		)
	};
}
