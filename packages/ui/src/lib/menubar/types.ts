import type { Snippet } from 'svelte';
import type { HTMLAttributes, HTMLButtonAttributes } from 'svelte/elements';
import type { MenubarChoices } from '@jannabiforever/headless-ui/menubar';

export interface MenubarProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'role'> {
	/** What arrow keys and hovering do, and what the menus do. `menubarChoices` if left out. */
	choices?: MenubarChoices | undefined;
	/** `MenubarMenu`s. */
	children: Snippet;
}

export interface MenubarMenuProps {
	/** The menu cannot be opened. */
	disabled?: boolean | undefined;
	onopenchange?: ((open: boolean) => void) | undefined;
	/** A `MenubarTrigger` and a `MenubarContent`. */
	children: Snippet;
}

/** To disable it, set `disabled` on the `MenubarMenu`. */
export interface MenubarTriggerProps extends Omit<HTMLButtonAttributes, 'children' | 'disabled'> {
	children: Snippet;
}
