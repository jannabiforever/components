import type { Snippet } from 'svelte';
import type { HTMLButtonAttributes } from 'svelte/elements';
import type { SelectEntry, SelectItem, SelectItemOf } from '@jannabiforever/headless-ui/select';

export type SelectSize = 'sm' | 'default';

/** What `Select` and `MultiSelect` share. Other attributes go to the button. */
export interface SelectBaseProps<Item extends SelectItem> extends Omit<
	HTMLButtonAttributes,
	'children' | 'value' | 'onchange' | 'type' | 'role' | 'name' | 'form' | 'popover'
> {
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

export interface SelectProps<Entry extends SelectEntry> extends SelectBaseProps<SelectItemOf<Entry>> {
	/** Options, or groups of them. Your own fields on an option reach the `item` snippet. */
	options: readonly Entry[];
	/** `undefined` while nothing is chosen. */
	value?: SelectItemOf<Entry>['value'] | undefined;
	onvaluechange?: ((value: SelectItemOf<Entry>['value']) => void) | undefined;
}

export interface MultiSelectProps<Entry extends SelectEntry> extends SelectBaseProps<SelectItemOf<Entry>> {
	/** Options, or groups of them. Your own fields on an option reach the `item` snippet. */
	options: readonly Entry[];
	/** In the order they were chosen. */
	value?: readonly SelectItemOf<Entry>['value'][] | undefined;
	onvaluechange?: ((value: SelectItemOf<Entry>['value'][]) => void) | undefined;
}
