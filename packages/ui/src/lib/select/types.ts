import type { Snippet } from 'svelte';
import type { HTMLButtonAttributes } from 'svelte/elements';
import type { ListEntries, SelectItem } from '@jannabiforever/headless-ui/select';

export type SelectSize = 'sm' | 'md';

/** What `Select` and `MultiSelect` share. Other attributes go to the button. */
export interface SelectBaseProps<Item extends SelectItem> extends Omit<
	HTMLButtonAttributes,
	'children' | 'value' | 'onchange' | 'type' | 'role' | 'name' | 'form' | 'popover'
> {
	/** Options, or groups of them. Your own fields on an option reach the `item` snippet. */
	options: ListEntries<Item>;
	/** Shown while nothing is chosen. */
	placeholder?: string | undefined;
	size?: SelectSize | undefined;
	/** Draws an option in the list and, once chosen, in the button. The default is its label. */
	item?: Snippet<[item: Item]> | undefined;
	/** Sends the value with a form under this name. */
	name?: string | undefined;
	/** The id of the form, if the select is outside it. */
	form?: string | undefined;
	/** Stops a form from being sent while nothing is chosen. */
	required?: boolean | undefined;
}

export interface SelectProps<Item extends SelectItem> extends SelectBaseProps<Item> {
	/** `undefined` while nothing is chosen. */
	value?: Item['value'] | undefined;
	onchange?: ((value: Item['value']) => void) | undefined;
}

export interface MultiSelectProps<Item extends SelectItem> extends SelectBaseProps<Item> {
	/** In the order they were chosen. */
	value?: readonly Item['value'][] | undefined;
	onchange?: ((value: Item['value'][]) => void) | undefined;
}
