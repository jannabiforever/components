import type { HTMLSelectAttributes } from 'svelte/elements';

export type NativeSelectSize = 'sm' | 'default';

/** One option. A form sends the value as text, so it is limited to what text can stand for. */
export type NativeSelectItem<Value extends string | number = string | number> = {
	readonly value: Value;
	readonly label: string;
	readonly disabled?: boolean | undefined;
};

export type NativeSelectGroup<Item extends NativeSelectItem = NativeSelectItem> = {
	readonly label: string;
	readonly items: readonly Item[];
};

export type NativeSelectEntry = NativeSelectItem | NativeSelectGroup;

/** Every value inside a list written as an array of options and groups. */
export type NativeSelectValue<Entry extends NativeSelectEntry> = Entry extends NativeSelectItem
	? Entry['value']
	: Entry extends NativeSelectGroup
		? Entry['items'][number]['value']
		: never;

// Generic over the entry, not the value: otherwise TypeScript takes the values from the first group
// and rejects the others.
export interface NativeSelectProps<Entry extends NativeSelectEntry> extends Omit<
	HTMLSelectAttributes,
	| 'children'
	| 'value'
	| 'bind:value'
	| 'defaultValue'
	| 'defaultvalue'
	| 'onchange'
	| 'on:change'
	| 'multiple'
	| 'size'
> {
	/** Options, or groups of them. */
	options: readonly Entry[];
	/** `undefined` while nothing is chosen. A form reset goes back to the value it started with. */
	value?: NativeSelectValue<Entry> | undefined;
	/** Runs when the user chooses, not on a form reset. */
	onvaluechange?: ((value: NativeSelectValue<Entry>) => void) | undefined;
	/** Shown while nothing is chosen. It cannot be chosen itself, and a form does not send it. */
	placeholder?: string | undefined;
	/** The height. The number of visible rows that HTML calls `size` is not offered. */
	size?: NativeSelectSize | undefined;
}
