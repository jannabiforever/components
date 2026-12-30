import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';

/** The unit is required: CSS drops a bare number without an error. */
export type TypographyLength = `${number}${'px' | 'rem' | 'em'}`;

/**
 * - `default`: articles and documentation
 * - `chat`: messages, a little tighter
 * - `compact`: side panels and dense screens
 * - `reading`: long text, larger and looser
 */
export type TypographyPreset = 'default' | 'chat' | 'compact' | 'reading';

export interface TypographyProps extends HTMLAttributes<HTMLDivElement> {
	/** Plain HTML elements to style, such as rendered Markdown. */
	children: Snippet;
	/** Starting values for `size`, `leading` and `flow`. */
	preset?: TypographyPreset | undefined;
	/** Size of body text. `em` follows the surrounding text. Headings and code scale with it. */
	size?: TypographyLength | undefined;
	/** Line height of body text, as a multiple of its size. */
	leading?: number | undefined;
	/** Gap between blocks. Every other gap derives from it. `em` means the body text size. */
	flow?: TypographyLength | undefined;
}

export interface TypographyScrollProps
	extends Omit<HTMLAttributes<HTMLDivElement>, 'aria-label' | 'aria-labelledby'> {
	/** Usually one wide table. */
	children: Snippet;
	/** Names the area, because it takes keyboard focus so that arrow keys can scroll it. */
	label: string;
}

export interface TypographyExcludeProps extends HTMLAttributes<HTMLDivElement> {
	/** Content that keeps its own styles. A `Typography` inside it stays plain too. */
	children: Snippet;
}
