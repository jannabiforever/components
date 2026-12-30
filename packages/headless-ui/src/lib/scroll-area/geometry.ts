/** Where a thumb is, as shares from 0 to 1, so that the track never has to be measured. */
export type Thumb = {
	/** The share of the content in view, and so the share of the track the thumb fills. */
	readonly length: number;
	/** How far it is scrolled. 0 is the start, 1 the end. */
	readonly progress: number;
};

/** Pixels along one axis. `scroll` counts from the start edge, so it is never negative by design. */
export type ScrollPosition = {
	readonly viewport: number;
	readonly content: number;
	readonly scroll: number;
};

/** The thumb for a position, or `undefined` if everything fits. */
export function thumbAt({ viewport, content, scroll }: ScrollPosition): Thumb | undefined {
	const room = content - viewport;
	// Browsers round both sizes, so content that fits exactly can look one pixel too long.
	if (room <= 1) return undefined;
	// Safari scrolls past both ends for a moment.
	return { length: viewport / content, progress: clamp(scroll / room) };
}

/** A pointer on a track. All lengths count from the start of the track, in the same unit. */
export type Grab = {
	readonly pointer: number;
	readonly track: number;
	readonly thumb: { readonly start: number; readonly length: number };
};

/**
 * The point of the thumb that stays under the pointer. Beside the thumb that is its middle, so a
 * press on the track brings the thumb to the pointer.
 */
export function holdPoint({ pointer, thumb }: Omit<Grab, 'track'>): number {
	const point = pointer - thumb.start;
	return point >= 0 && point <= thumb.length ? point : thumb.length / 2;
}

/** The progress, from 0 to 1, that puts the held point of the thumb under the pointer. */
export function progressAt({ pointer, track, thumb }: Grab, hold: number): number {
	const room = track - thumb.length;
	return room > 0 ? clamp((pointer - hold) / room) : 0;
}

function clamp(share: number) {
	return Math.min(1, Math.max(0, share));
}
