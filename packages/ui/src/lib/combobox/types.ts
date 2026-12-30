import type { Snippet } from 'svelte';
import type { HTMLButtonAttributes, HTMLInputAttributes } from 'svelte/elements';
import type {
	ComboboxEntry,
	ComboboxFilter,
	ComboboxHighlight,
	ComboboxItem,
	ComboboxItemOf
} from '@jannabiforever/headless-ui/combobox';

export type ComboboxSize = 'sm' | 'default';

type OwnedAttributes =
	| 'children'
	| 'value'
	| 'onchange'
	| 'type'
	| 'role'
	| 'name'
	| 'form'
	| 'size'
	| 'list'
	| 'popover'
	| 'placeholder';

/** What every combobox shares. */
interface ComboboxBaseProps<
	Entry extends ComboboxEntry,
	Item extends ComboboxItem = ComboboxItemOf<Entry>
> {
	/** Options, or groups of them. Your own fields on an option reach the `item` snippet. */
	options: readonly Entry[];
	/** Shown in the list, and read out, when no option matches. */
	empty: string;
	/** Shown while nothing is chosen. */
	placeholder?: string | undefined;
	size?: ComboboxSize | undefined;
	/** Draws an option in the list. The default is its label. */
	item?: Snippet<[item: Item]> | undefined;
	/** By default `first`: typing makes the first match active, so that Enter chooses it. */
	highlight?: ComboboxHighlight | undefined;
	/** By default the label has to contain the text. Use `() => true` if a server does the search. */
	matches?: ComboboxFilter<Item> | undefined;
	/** Runs with the text to search for, and with '' when a search ends. */
	onsearch?: ((query: string) => void) | undefined;
	/** Sends the value with a form under this name. */
	name?: string | undefined;
	/** The id of the form, if the combobox is outside it. */
	form?: string | undefined;
	/** Stops a form from being sent while nothing is chosen. */
	required?: boolean | undefined;
}

type InputProps = Omit<HTMLInputAttributes, OwnedAttributes | 'required' | 'readonly'>;
type ButtonProps = Omit<HTMLButtonAttributes, OwnedAttributes>;

interface OneValue<Entry extends ComboboxEntry> {
	/** `undefined` while nothing is chosen. */
	value?: ComboboxItemOf<Entry>['value'] | undefined;
	onvaluechange?: ((value: ComboboxItemOf<Entry>['value'] | undefined) => void) | undefined;
}

/** Other attributes go to the text field. */
export interface ComboboxProps<Entry extends ComboboxEntry>
	extends InputProps, ComboboxBaseProps<Entry>, OneValue<Entry> {
	/** Names the button that clears the value. Without it there is no button. */
	clearLabel?: string | undefined;
}

/** Other attributes go to the text field. */
export interface MultiComboboxProps<Entry extends ComboboxEntry>
	extends InputProps, ComboboxBaseProps<Entry> {
	/** In the order they were chosen. */
	value?: readonly ComboboxItemOf<Entry>['value'][] | undefined;
	onvaluechange?: ((value: ComboboxItemOf<Entry>['value'][]) => void) | undefined;
	/** Names the button that removes one chosen option, such as `Remove Apple`. */
	removeLabel: (label: string) => string;
}

/** Other attributes go to the button. */
export interface PopupComboboxProps<Entry extends ComboboxEntry>
	extends ButtonProps, ComboboxBaseProps<Entry>, OneValue<Entry> {
	/** Names the text field above the list, and is its placeholder. */
	searchLabel: string;
}
