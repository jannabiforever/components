import type { Collapsible } from '@jannabiforever/headless-ui/collapsible';
import type { Snippet } from 'svelte';
import type { HTMLAttributes, HTMLButtonAttributes } from 'svelte/elements';

/** `of` sets the rest of what the element needs, so those attributes cannot be passed. */
export type CollapsibleTriggerProps = Omit<
	HTMLButtonAttributes,
	Extract<keyof Collapsible['trigger'], string> | 'children'
> & {
	/** What it opens and closes. */
	of: Collapsible;
	/** It is inside a button, so it must not hold links or buttons. */
	children: Snippet;
};

export type CollapsibleContentProps = Omit<
	HTMLAttributes<HTMLDivElement>,
	Extract<keyof Collapsible['panel'], string> | 'children'
> & {
	/** What opens and closes it. */
	of: Collapsible;
	children: Snippet;
};
