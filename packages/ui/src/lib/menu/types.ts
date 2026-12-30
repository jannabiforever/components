import type { Snippet } from 'svelte';
import type { HTMLAnchorAttributes, HTMLAttributes } from 'svelte/elements';
import type { AfterSelect, Align, CheckboxState, Side } from '@jannabiforever/headless-ui/menu';

type Div = HTMLAttributes<HTMLDivElement>;

export interface MenuContentProps extends Omit<Div, 'children'> {
	/** The side of the trigger it opens on. It takes the other side when there is no room. */
	side?: Side | undefined;
	align?: Align | undefined;
	/** Space to the trigger, in pixels. */
	gap?: number | undefined;
	children: Snippet;
}

export type MenuItemVariant = 'default' | 'destructive';

interface ItemOptions {
	disabled?: boolean | undefined;
	/** Runs when the item is chosen by click, key or touch. By then the menu has closed. */
	onselect?: (() => void) | undefined;
	/** Close the menu or keep it open after this item, instead of what the menu does for its kind. */
	then?: AfterSelect | undefined;
	/** What typing matches, if not the text shown. */
	textValue?: string | undefined;
	children: Snippet;
}

export interface MenuItemProps extends ItemOptions, Omit<Div, 'children' | 'onselect'> {
	variant?: MenuItemVariant | undefined;
	/** Lines the text up with items that have a check mark. */
	inset?: boolean | undefined;
}

export interface MenuLinkItemProps
	extends ItemOptions, Omit<HTMLAnchorAttributes, 'children' | 'onselect' | 'href'> {
	href: string;
	variant?: MenuItemVariant | undefined;
	inset?: boolean | undefined;
}

export interface MenuCheckboxItemProps extends ItemOptions, Omit<Div, 'children' | 'onselect'> {
	checked?: CheckboxState | undefined;
	oncheckedchange?: ((checked: boolean) => void) | undefined;
}

/** `T` is one type for the value and every option, so an option that cannot be chosen is an error. */
export interface MenuRadioGroupProps<T> extends Omit<Div, 'children'> {
	options: readonly T[];
	value: T;
	onvaluechange?: ((value: T) => void) | undefined;
	isDisabled?: ((option: T) => boolean) | undefined;
	/** Close the menu or keep it open after choosing, instead of what the menu does for radio items. */
	then?: AfterSelect | undefined;
	/** A `MenuLabel` for the group. */
	label?: Snippet | undefined;
	/** Draws one option. */
	children: Snippet<[option: T]>;
}

export interface MenuGroupProps extends Omit<Div, 'children'> {
	children: Snippet;
}

export interface MenuLabelProps extends Omit<Div, 'children'> {
	inset?: boolean | undefined;
	children: Snippet;
}

export type MenuSeparatorProps = Omit<Div, 'children'>;

export interface MenuShortcutProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
	children: Snippet;
}

export interface MenuSubProps {
	children: Snippet;
}

export interface MenuSubTriggerProps extends Omit<Div, 'children'> {
	disabled?: boolean | undefined;
	inset?: boolean | undefined;
	textValue?: string | undefined;
	children: Snippet;
}
