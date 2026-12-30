import type {
	ToggleGroupItemProps,
	ToggleGroupRootProps
} from '@jannabiforever/headless-ui/toggle-group';
import type { Snippet } from 'svelte';

export type ToggleGroupVariant = 'default' | 'outline';

export type ToggleGroupSize = 'sm' | 'default' | 'lg';

export interface ToggleGroupProps<Value extends string> extends ToggleGroupRootProps<Value> {
	variant?: ToggleGroupVariant | undefined;
	size?: ToggleGroupSize | undefined;
	/** Puts the items edge to edge, as one control. Items must be direct children for this. */
	joined?: boolean | undefined;
}

/** A square item with only an icon. */
export interface ToggleGroupIconItemProps<Value extends string> extends Omit<
	ToggleGroupItemProps<Value>,
	'aria-label' | 'aria-labelledby' | 'children'
> {
	/** What the item turns on, for people who cannot see the icon. Keep it the same when on. */
	label: string;
	/** The icon. */
	children: Snippet;
}
