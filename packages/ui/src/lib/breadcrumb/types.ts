import type { Snippet } from 'svelte';
import type { HTMLAnchorAttributes, HTMLAttributes, HTMLLiAttributes, HTMLOlAttributes } from 'svelte/elements';

export interface BreadcrumbProps extends Omit<HTMLAttributes<HTMLElement>, 'aria-label'> {
	/** Name of the navigation landmark. Translate it with the page. Defaults to `Breadcrumb`. */
	label?: string | undefined;
	children: Snippet;
}

export interface BreadcrumbListProps extends HTMLOlAttributes {
	children: Snippet;
}

export interface BreadcrumbItemProps extends HTMLLiAttributes {
	children: Snippet;
}

/** An `<a>` without `href` is not a link and takes no focus, so `href` is required. */
export interface BreadcrumbLinkProps extends Omit<HTMLAnchorAttributes, 'aria-current'> {
	href: string;
	children: Snippet;
}

/** The current page. It is not a link, so it takes no `href`, and `aria-current` is always `page`. */
export interface BreadcrumbPageProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'aria-current'> {
	children: Snippet;
}

/** Always hidden from assistive technology, because the list already gives the order. */
export interface BreadcrumbSeparatorProps extends Omit<HTMLLiAttributes, 'aria-hidden' | 'children'> {
	/** Replaces the chevron. Only the chevron is mirrored in right-to-left text. */
	children?: Snippet | undefined;
}

export interface BreadcrumbEllipsisProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
	/** Read in place of the dots, and names a button around them. Defaults to `More`. */
	label?: string | undefined;
}
