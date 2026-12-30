import type { Snippet } from 'svelte';
import type { HTMLButtonAttributes } from 'svelte/elements';
import type { MenuChoices, MenuTrigger } from '@jannabiforever/headless-ui/menu';

export interface DropdownMenuProps {
	/** What Escape, Tab, clicks outside and choosing do. `menuChoices` if left out. */
	choices?: MenuChoices | undefined;
	onopenchange?: ((open: boolean) => void) | undefined;
	children: Snippet;
}

export interface DropdownMenuTriggerProps extends Omit<HTMLButtonAttributes, 'children'> {
	children: Snippet;
}

export interface DropdownMenuCustomTriggerProps {
	/** Draws the button. Spread `props` onto it, or onto a component that passes them to one. */
	children: Snippet<[props: MenuTrigger['props']]>;
}
