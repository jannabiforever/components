import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';
import type { ContextMenu } from '@jannabiforever/headless-ui/context-menu';
import type { MenuChoices } from '@jannabiforever/headless-ui/menu';
import type { MenuContentProps } from '../menu/index.js';

export interface ContextMenuProps {
	/** Leaves the area to the browser's own menu. */
	disabled?: boolean | undefined;
	/** What Escape, Tab, clicks outside and choosing do. `menuChoices` if left out. */
	choices?: MenuChoices | undefined;
	onopenchange?: ((open: boolean) => void) | undefined;
	children: Snippet;
}

/** The menu handles both events here. To leave out a part of the area, stop them on that part. */
export interface ContextMenuTriggerProps extends Omit<
	HTMLAttributes<HTMLDivElement>,
	'children' | 'oncontextmenu' | 'ontouchstart'
> {
	children: Snippet;
}

export interface ContextMenuCustomTriggerProps {
	/** Draws the area. Spread `props` onto it, or onto a component that passes them to one. */
	children: Snippet<[props: ContextMenu['areaProps']]>;
}

/** It opens at the pointer, so there is no side to choose. */
export interface ContextMenuContentProps extends Omit<
	MenuContentProps,
	'side' | 'align' | 'gap' | 'aria-label' | 'aria-labelledby'
> {
	/** Names the menu for screen readers, because no button does. */
	label: string;
}
