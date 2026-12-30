import type { AccordionItemOptions, AccordionValue } from '@jannabiforever/headless-ui/accordion';
import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';

export type AccordionVariant = 'lines' | 'bordered';

export interface AccordionProps extends HTMLAttributes<HTMLDivElement> {
	/** `lines` puts a line between items. `bordered` also puts a box around them. */
	variant?: AccordionVariant | undefined;
	children: Snippet;
}

export interface AccordionItemProps<Value extends AccordionValue>
	extends AccordionItemOptions<Value>, Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
	/** What the trigger shows. It is inside a button, so it must not hold links or buttons. */
	title: string | Snippet;
	children: Snippet;
}
