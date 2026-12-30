import type { Snippet } from 'svelte';
import type { HTMLAnchorAttributes, HTMLAttributes, HTMLLiAttributes } from 'svelte/elements';

export type ItemVariant = 'default' | 'outline' | 'muted';

export type ItemSize = 'default' | 'sm' | 'xs';

/** `icon` sizes an icon, `image` crops an `img` to a square. For an avatar, use `default`. */
export type ItemMediaVariant = 'default' | 'icon' | 'image';

interface Look {
	variant?: ItemVariant | undefined;
	size?: ItemSize | undefined;
}

/** What the plain parts share. Exported because their published types name it. */
export interface PartProps extends HTMLAttributes<HTMLDivElement> {
	children: Snippet;
}

/** A `div`, or a `li` in an `ItemGroup`. */
export interface ItemProps extends HTMLAttributes<HTMLElement>, Look {
	children: Snippet;
}

/**
 * An item that is one link. Nothing inside it can be a link or a button, so `ItemActions` throws
 * here. For a row with both, use `Item` and put a link in its title.
 */
export interface ItemLinkProps extends Omit<HTMLAnchorAttributes, 'href' | 'role'>, Look {
	href: string;
	children: Snippet;
}

/** A list. Only `Item`, `ItemLink` and `ItemSeparator` can be directly inside. */
export interface ItemGroupProps extends Omit<HTMLAttributes<HTMLUListElement>, 'role'> {
	children: Snippet;
}

/**
 * A line between two items of an `ItemGroup`. Screen readers skip it, because the list already
 * separates its items.
 */
export type ItemSeparatorProps = Omit<
	HTMLLiAttributes,
	'children' | 'role' | 'aria-hidden' | 'tabindex' | 'value'
>;

export interface ItemMediaProps extends PartProps {
	variant?: ItemMediaVariant | undefined;
}

/** Takes the free space. A second one in the same item is only as wide as its text. */
export type ItemContentProps = PartProps;

export type ItemTitleProps = PartProps;

export type ItemDescriptionProps = PartProps;

/** Buttons and links at the end of an `Item`. For a plain icon in an `ItemLink`, use `ItemMedia`. */
export type ItemActionsProps = PartProps;

/** A full row above the content. */
export type ItemHeaderProps = PartProps;

/** A full row below the content. */
export type ItemFooterProps = PartProps;
