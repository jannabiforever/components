/** A side of a box, or of the screen. */
export type Side = 'top' | 'right' | 'bottom' | 'left';

/** Along the edge of the anchor. `start` and `end` follow the reading direction. */
export type Align = 'start' | 'center' | 'end';

export type Rect = Readonly<Record<'x' | 'y' | 'width' | 'height', number>>;
export type Size = Readonly<Record<'width' | 'height', number>>;

export interface PlaceInput {
	readonly anchor: Rect;
	readonly floating: Size;
	readonly viewport: Size;
	readonly side: Side;
	readonly align: Align;
	/** Between the anchor and the floating element. */
	readonly gap: number;
	/** Kept free at the edges of the viewport. */
	readonly margin: number;
	readonly rtl: boolean;
}

export interface Placement {
	readonly x: number;
	readonly y: number;
	/** Where it ended up, which is the opposite side if it did not fit. */
	readonly side: Side;
	/** The room on that side. A larger element should scroll. */
	readonly available: Size;
}

const opposite = {
	top: 'bottom',
	bottom: 'top',
	left: 'right',
	right: 'left'
} as const satisfies Record<Side, Side>;

/**
 * Works out where a floating element goes. Every rule is here:
 *
 * 1. It goes on the side asked for if it fits there.
 * 2. Otherwise it goes on that side or the opposite one, whichever has more room.
 * 3. Along the edge it follows `align`, then slides as far as needed to stay in the viewport.
 */
export function place(input: PlaceInput): Placement {
	const { anchor, floating, viewport, align, gap, margin, rtl } = input;
	const room: Record<Side, number> = {
		top: anchor.y - gap - margin,
		bottom: viewport.height - (anchor.y + anchor.height) - gap - margin,
		left: anchor.x - gap - margin,
		right: viewport.width - (anchor.x + anchor.width) - gap - margin
	};
	const vertical = input.side === 'top' || input.side === 'bottom';
	const needed = vertical ? floating.height : floating.width;
	const other = opposite[input.side];
	const side = needed <= room[input.side] || room[input.side] >= room[other] ? input.side : other;
	const free = Math.max(0, room[side]);

	/** Along the edge of the anchor. */
	const slide = (start: number, length: number, size: number, limit: number, flip: boolean) => {
		const shift = { start: 0, center: 0.5, end: 1 }[align];
		const wanted = start + (length - size) * (flip ? 1 - shift : shift);
		// If it is larger than the viewport, its start stays in view.
		return Math.max(margin, Math.min(wanted, limit - margin - size));
	};

	if (vertical) {
		return {
			x: slide(anchor.x, anchor.width, floating.width, viewport.width, rtl),
			y: side === 'top' ? anchor.y - gap - floating.height : anchor.y + anchor.height + gap,
			side,
			available: { width: Math.max(0, viewport.width - 2 * margin), height: free }
		};
	}
	return {
		x: side === 'left' ? anchor.x - gap - floating.width : anchor.x + anchor.width + gap,
		y: slide(anchor.y, anchor.height, floating.height, viewport.height, false),
		side,
		available: { width: free, height: Math.max(0, viewport.height - 2 * margin) }
	};
}
