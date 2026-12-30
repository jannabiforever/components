import type { HTMLAttributes, HTMLButtonAttributes } from 'svelte/elements';
import type { ToggleGroupHandle } from './toggle-group.svelte.js';

export interface ToggleGroupRootProps<Value extends string> extends Omit<
	HTMLAttributes<HTMLDivElement>,
	'role'
> {
	/** What `useOne`, `useOptional` or `useMany` returned. */
	of: ToggleGroupHandle<Value>;
}

export interface ToggleGroupItemProps<Value extends string> extends Omit<
	HTMLButtonAttributes,
	'role' | 'type' | 'value' | 'disabled' | 'tabindex' | 'aria-pressed' | 'aria-disabled'
> {
	/** What `useOne`, `useOptional` or `useMany` returned. */
	of: ToggleGroupHandle<Value>;
	/** The item this turns on and off. */
	value: NoInfer<Value>;
	disabled?: boolean | undefined;
}
