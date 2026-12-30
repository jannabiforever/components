/**
 * What left and right mean in each reading direction. Nothing here touches the DOM.
 *
 * `rules/direction.md` is written from these.
 */

/**
 * The way text and layout run. HTML's `dir="auto"` is not one: it asks the browser to pick from the
 * text, so the answer is not known until the element is on the page. `directionOf` reads it there.
 */
export type Direction = 'ltr' | 'rtl';

/** `start` is where a line of text begins. */
export type InlineSide = 'start' | 'end';

/** What applies when nothing states a direction. It is also what HTML does. */
export const defaultDirection = 'ltr' satisfies Direction;

/** The physical side that `start` and `end` are on. */
export const physicalSides = {
	ltr: { start: 'left', end: 'right' },
	rtl: { start: 'right', end: 'left' }
} as const satisfies Record<Direction, Record<InlineSide, 'left' | 'right'>>;

/** The side each arrow key points to. */
export const arrowSides = {
	ltr: { ArrowLeft: 'start', ArrowRight: 'end' },
	rtl: { ArrowLeft: 'end', ArrowRight: 'start' }
} as const satisfies Record<Direction, Record<'ArrowLeft' | 'ArrowRight', InlineSide>>;

/** The side a key points to, or `undefined` if it is not a left or right arrow. */
export function sideForKey(direction: Direction, key: string): InlineSide | undefined {
	return key === 'ArrowLeft' || key === 'ArrowRight' ? arrowSides[direction][key] : undefined;
}
