import type { ButtonProps as HeadlessButtonProps } from '@jannabiforever/headless-ui/button';
import type { Snippet } from 'svelte';
import type { HTMLAnchorAttributes } from 'svelte/elements';

export type ButtonVariant =
	| 'default'
	| 'outline'
	| 'secondary'
	| 'ghost'
	| 'destructive'
	| 'link';

export type ButtonSize = 'xs' | 'sm' | 'default' | 'lg';

type Look = {
	variant?: ButtonVariant | undefined;
	size?: ButtonSize | undefined;
};

/**
 * Put `data-icon="inline-start"` or `data-icon="inline-end"` on an icon next to the text, to even
 * out the space around it.
 */
export type ButtonProps = HeadlessButtonProps & Look & { children: Snippet };

/** A square button with only an icon. */
export type IconButtonProps = Omit<
	HeadlessButtonProps,
	'aria-label' | 'aria-labelledby' | 'children'
> & {
	/** What the button does, for people who cannot see the icon. */
	label: string;
	/** The `link` look underlines text, and there is none here. */
	variant?: Exclude<ButtonVariant, 'link'> | undefined;
	size?: ButtonSize | undefined;
	/** The icon. */
	children: Snippet;
};

/**
 * A link that looks like a button. It stays a link to the browser and to screen readers, so it
 * opens in a new tab, and cannot be disabled.
 */
export type LinkButtonProps = Omit<HTMLAnchorAttributes, 'href' | 'role'> &
	Look & {
		href: string;
		children: Snippet;
	};
