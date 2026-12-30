import type { ToggleProps as HeadlessToggleProps } from '@jannabiforever/headless-ui/toggle';
import type { Snippet } from 'svelte';

export type ToggleVariant = 'default' | 'outline';

export type ToggleSize = 'sm' | 'default' | 'lg';

type Look = {
	variant?: ToggleVariant | undefined;
	size?: ToggleSize | undefined;
};

export type ToggleProps = HeadlessToggleProps & Look & { children: Snippet };

/** A square toggle with only an icon. */
export type IconToggleProps = Omit<
	HeadlessToggleProps,
	'aria-label' | 'aria-labelledby' | 'children'
> &
	Look & {
		/** What it turns on, for people who cannot see the icon. Keep it the same when on. */
		label: string;
		/** The icon. */
		children: Snippet;
	};
