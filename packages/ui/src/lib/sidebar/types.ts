import type { ButtonProps } from '@jannabiforever/headless-ui/button';
import type { SidebarOptions } from '@jannabiforever/headless-ui/sidebar';
import type { Snippet } from 'svelte';
import type { HTMLAnchorAttributes, HTMLAttributes, HTMLLiAttributes } from 'svelte/elements';
import type { IconButtonProps } from '../button/index.js';

/** The options of the sidebar, and attributes for the element around it and the page. */
export type SidebarProviderProps = Omit<
	HTMLAttributes<HTMLDivElement>,
	keyof SidebarOptions | 'children'
> &
	Omit<SidebarOptions, 'narrow' | 'follow' | 'collapse'> & {
		/** What is left when it is collapsed: nothing, or a strip of icons. `offcanvas` by default. */
		collapse?: SidebarOptions['collapse'] | undefined;
		/** What following a link in the sheet does to the sheet. `close` by default. */
		follow?: SidebarOptions['follow'] | undefined;
		children: Snippet;
	};

/** A physical edge, as in `Sheet`. It stays there in right-to-left text. */
export type SidebarSide = 'left' | 'right';

/** `sidebar` touches the edge, `floating` is a card, and `inset` makes the page the card. */
export type SidebarVariant = 'sidebar' | 'floating' | 'inset';

export type SidebarRootProps = {
	side?: SidebarSide | undefined;
	variant?: SidebarVariant | undefined;
	/** A CSS length. `16rem` by default. */
	width?: string | undefined;
	/** The width of the sheet on a narrow screen. `18rem` by default. */
	sheetWidth?: string | undefined;
	/** Adds a strip along the edge to click with a mouse. This is its tooltip. */
	railLabel?: string | undefined;
	/** Adds a close button to the sheet. This is what a screen reader calls it. */
	closeLabel?: string | undefined;
	/** For the box that holds the content, on wide and narrow screens. */
	class?: HTMLAttributes<HTMLDivElement>['class'];
	/** On a narrow screen this is rendered anew each time the sheet opens. */
	children: Snippet;
};

export type SidebarTriggerProps = Omit<
	IconButtonProps,
	'type' | 'children' | 'aria-expanded' | 'aria-controls'
> & {
	/** The icon. A window with a side panel by default. */
	children?: Snippet | undefined;
};

export type SidebarSectionProps = HTMLAttributes<HTMLDivElement> & { children: Snippet };

export type SidebarGroupProps = Omit<
	HTMLAttributes<HTMLDivElement>,
	'children' | 'role' | 'aria-label' | 'aria-labelledby'
> & {
	/** Shown above the group, and hidden in the strip of icons. */
	label?: string | undefined;
	/** A button beside the label, such as a `MenuAction`. */
	action?: Snippet | undefined;
	children: Snippet;
};

export type SidebarMenuProps = HTMLAttributes<HTMLUListElement> & { children: Snippet };
export type SidebarMenuItemProps = HTMLLiAttributes & { children: Snippet };

export type SidebarMenuSize = 'sm' | 'default' | 'lg';
export type SidebarMenuVariant = 'default' | 'outline';

type Look = {
	size?: SidebarMenuSize | undefined;
	variant?: SidebarMenuVariant | undefined;
	/** Shown beside the row while only its icon is. Without it, nothing says what the icon means. */
	tooltip?: string | undefined;
};

/** Put an icon first and the text in a `<span>`. The strip of icons then shows only the icon. */
export type SidebarMenuButtonProps = ButtonProps & Look & { children: Snippet };

type LinkProps = Omit<HTMLAnchorAttributes, 'href' | 'role' | 'aria-current'> & {
	href: string;
	/** Whether this is the page being shown. */
	current?: boolean | undefined;
	children: Snippet;
};

/** Put an icon first and the text in a `<span>`. The strip of icons then shows only the icon. */
export type SidebarMenuLinkProps = LinkProps & Look;
export type SidebarMenuSubLinkProps = LinkProps;

export type SidebarMenuActionProps = Omit<
	ButtonProps,
	'aria-label' | 'aria-labelledby' | 'children'
> & {
	/** What it does, for people who cannot see the icon. */
	label: string;
	/** `hover` shows it when the row is hovered or focused. Touch screens always show it. */
	appear?: 'always' | 'hover' | undefined;
	/** The icon. */
	children: Snippet;
};
