import type { Snippet } from 'svelte';
import type { HTMLAnchorAttributes, HTMLAttributes, HTMLButtonAttributes } from 'svelte/elements';

/** Every look a bubble can have. */
export const bubbleVariants = [
	/** Strong primary bubble, usually the current user. */
	'default',
	/** Standard neutral bubble. */
	'secondary',
	/** Quieter than `secondary`. */
	'muted',
	/** Lightly coloured with the primary colour. */
	'tinted',
	/** Bordered, for rich content. */
	'outline',
	/** No frame and no width limit, for assistant text. */
	'ghost',
	/** An error. Say what went wrong in the text too, not only by colour. */
	'destructive'
] as const;

export type BubbleVariant = (typeof bubbleVariants)[number];

/** Follows the writing direction, so `end` is the left side in RTL text. */
export type BubbleAlign = 'start' | 'end';

type WithChildren<Attributes> = Omit<Attributes, 'children'> & { children: Snippet };

export type BubbleProps = WithChildren<HTMLAttributes<HTMLDivElement>> & {
	variant?: BubbleVariant | undefined;
	/** Defaults to the side of the `Message` around it, or `start` without one. */
	align?: BubbleAlign | undefined;
};

export type BubbleGroupProps = WithChildren<HTMLAttributes<HTMLDivElement>>;

export type BubbleContentProps = WithChildren<HTMLAttributes<HTMLDivElement>>;

/** `href` is required: an `<a>` without one can't be focused and isn't a link. */
export type BubbleLinkProps = WithChildren<Omit<HTMLAnchorAttributes, 'href'>> & { href: string };

export type BubbleButtonProps = WithChildren<Omit<HTMLButtonAttributes, 'type'>> & {
	/** Defaults to `button`. The browser's own default, `submit`, has to be asked for. */
	type?: 'button' | 'submit' | 'reset' | undefined;
};

/**
 * What a screen reader finds in the row.
 *
 * - `summary`: one image, read as `label`. The emoji inside are hidden, so put no buttons in it.
 * - `controls`: a group named `label`, whose buttons can be reached one by one.
 */
export type BubbleReactionsKind = 'summary' | 'controls';

export type BubbleReactionsProps = WithChildren<
	Omit<HTMLAttributes<HTMLDivElement>, 'role' | 'aria-label' | 'aria-labelledby'>
> & {
	kind: BubbleReactionsKind;
	/** Read by screen readers, for example "Reactions: thumbs up, fire, and 8 more". */
	label: string;
	side?: 'top' | 'bottom' | undefined;
	align?: BubbleAlign | undefined;
};
