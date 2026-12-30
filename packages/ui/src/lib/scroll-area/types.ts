import type { ScrollAreaBars, ScrollAreaOrientation } from '@jannabiforever/headless-ui/scroll-area';
import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';

export type { ScrollAreaBars, ScrollAreaOrientation };

/** The area is a tab stop, so a screen reader must have something to say there. */
export type ScrollAreaName =
	| { label: string; 'aria-labelledby'?: undefined }
	| {
			/** The id of the visible text that names the area. */
			'aria-labelledby': string;
			label?: undefined;
	  };

/**
 * `class`, `style`, `dir` and `hidden` go to the box around the area. Everything else goes to the
 * element that scrolls, so `onscroll` and `{@attach}` work.
 */
interface ScrollAreaOwnProps extends Omit<
	HTMLAttributes<HTMLDivElement>,
	'role' | 'tabindex' | keyof ScrollAreaName | 'aria-label'
> {
	children: Snippet;
	/**
	 * The directions that scroll, `vertical` unless you say otherwise. Content that is too long in
	 * any other direction is cut off.
	 */
	orientation?: ScrollAreaOrientation | undefined;
	/**
	 * When the bars show. Touch screens and forced colours keep the native bars, whatever this says.
	 *
	 * - `auto`, the default: while there is something to scroll.
	 * - `always`: even if everything fits. The bars get their own space beside the content.
	 * - `hover`: while the pointer is inside, or it scrolls.
	 * - `scroll`: only while it scrolls.
	 */
	bars?: ScrollAreaBars | undefined;
}

export type ScrollAreaProps = ScrollAreaOwnProps & ScrollAreaName;
