import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';

export type AvatarSize = 'sm' | 'default' | 'lg';

/** `avatar` and `badge` are widths, `text` is the fallback's font size. */
export const avatarSizes = {
	sm: { avatar: '1.5rem', badge: '0.5rem', text: 'var(--ui-text-xs)' },
	default: { avatar: '2rem', badge: '0.625rem', text: 'var(--ui-text-sm)' },
	lg: { avatar: '2.5rem', badge: '0.75rem', text: 'var(--ui-text-sm)' }
} as const satisfies Record<AvatarSize, { avatar: string; badge: string; text: string }>;

/** Attributes that decide the accessible name. They come from `alt` or `label` instead. */
type NameAttribute = 'role' | 'aria-label' | 'aria-labelledby' | 'aria-hidden';
type SpanProps = Omit<HTMLAttributes<HTMLSpanElement>, NameAttribute | 'children'>;

export interface AvatarProps extends SpanProps {
	/** `null` or `''` shows the fallback. */
	src?: string | null | undefined;
	/**
	 * Who the avatar shows. Pass `''` if the name is already written next to it, so that a screen
	 * reader does not read it twice.
	 */
	alt: string;
	/**
	 * Shown while there is no picture: before it loads, if it fails, or without a `src`. Usually
	 * initials. A screen reader reads `alt` instead of this.
	 */
	fallback: string | Snippet;
	/** Follows the `AvatarGroup` around it if left out. */
	size?: AvatarSize | undefined;
	/** An `AvatarBadge`, placed at the bottom corner. */
	badge?: Snippet | undefined;
}

export interface AvatarBadgeProps extends SpanProps {
	/** What the badge means, such as "Online". Pass `''` if it means nothing on its own. */
	label: string;
	/** An icon. Not shown in a small avatar, where it would not be readable. */
	children?: Snippet | undefined;
}

export interface AvatarGroupProps extends Omit<HTMLAttributes<HTMLDivElement>, NameAttribute> {
	/** What the people have in common, such as "Reviewers". */
	label: string;
	/** For every avatar in the group that does not set its own. */
	size?: AvatarSize | undefined;
	children: Snippet;
}

export interface AvatarGroupCountProps extends HTMLAttributes<HTMLSpanElement> {
	/** How many more there are, such as `+3`. */
	children: Snippet;
}
