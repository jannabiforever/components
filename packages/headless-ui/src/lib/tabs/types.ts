import type { Snippet } from 'svelte';
import type { HTMLAttributes, HTMLButtonAttributes } from 'svelte/elements';
import type { TabsHandle } from './tabs.svelte.js';

export interface TabsListProps<Value extends string> extends Omit<
	HTMLAttributes<HTMLDivElement>,
	'role' | 'aria-orientation'
> {
	/** What `Tabs.use` returned. */
	of: TabsHandle<Value>;
}

export interface TabsTriggerProps<Value extends string> extends Omit<
	HTMLButtonAttributes,
	'role' | 'type' | 'value' | 'disabled' | 'tabindex' | 'aria-selected' | 'aria-controls'
> {
	/** What `Tabs.use` returned. */
	of: TabsHandle<Value>;
	/** The tab this selects. */
	value: NoInfer<Value>;
	disabled?: boolean | undefined;
}

export interface TabsPanelProps<Value extends string> extends Omit<
	HTMLAttributes<HTMLDivElement>,
	'role' | 'hidden' | 'aria-labelledby' | 'children'
> {
	/** What `Tabs.use` returned. */
	of: TabsHandle<Value>;
	/** The tab this belongs to. */
	value: NoInfer<Value>;
	/**
	 * What happens to the content while another tab is selected. `unmount` loses its state, such as
	 * typed text and scroll position. `keep` hides it, and renders every panel from the start.
	 */
	inactive: 'unmount' | 'keep';
	children: Snippet;
}
