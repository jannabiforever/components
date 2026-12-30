import type { HTMLAttributes } from 'svelte/elements';

export interface AspectRatioProps extends HTMLAttributes<HTMLDivElement> {
	/**
	 * Width divided by height, such as `16 / 9`. Must be positive and finite.
	 *
	 * The box keeps this ratio even when its content is taller; the content then
	 * overflows. Set `overflow` on the box to clip or scroll it.
	 */
	ratio: number;
}
