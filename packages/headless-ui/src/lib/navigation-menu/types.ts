import type { Snippet } from 'svelte';
import type { HTMLAttributes, HTMLButtonAttributes, HTMLLiAttributes } from 'svelte/elements';
import type { AnchoredOptions } from '../anchored/anchored.js';
import type { NavigationMenuHandle } from './navigation-menu.svelte.js';

export interface NavigationMenuRootProps<Value extends string> extends Omit<
	HTMLAttributes<HTMLElement>,
	'role' | 'aria-label' | 'aria-labelledby' | 'children'
> {
	/** What `NavigationMenu.use` returned. */
	of: NavigationMenuHandle<Value>;
	/** Tells this from other navigation, such as `Main`. Screen readers add that it is navigation. */
	label: string;
	/** `NavigationMenu.Item`, and `<li>` with a plain link. */
	children: Snippet;
}

export interface NavigationMenuItemProps<Value extends string> extends Omit<
	HTMLLiAttributes,
	'role' | 'value' | 'children'
> {
	/** What `NavigationMenu.use` returned. */
	of: NavigationMenuHandle<Value>;
	/** The name of this panel in the type of the menu. */
	value: NoInfer<Value>;
	/** One `NavigationMenu.Trigger`, then one `NavigationMenu.Content`. */
	children: Snippet;
}

export type NavigationMenuTriggerProps = Omit<
	HTMLButtonAttributes,
	| 'role'
	| 'type'
	| 'disabled'
	| 'tabindex'
	| 'popovertarget'
	| 'popovertargetaction'
	| 'aria-expanded'
	| 'aria-controls'
>;

/** What goes on the element, and where that goes. */
export type NavigationMenuContentProps = Omit<
	HTMLAttributes<HTMLDivElement>,
	'id' | 'popover' | 'children'
> &
	Omit<AnchoredOptions, 'anchor'> & {
		/** Links. They are in the page from the start, also while the panel is closed. */
		children: Snippet;
	};
