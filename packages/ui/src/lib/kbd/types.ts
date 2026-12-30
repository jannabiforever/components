import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';

export interface KbdProps extends HTMLAttributes<HTMLElement> {
	/** The key's label, such as `Esc` or `⌘`. */
	children: Snippet;
}

export interface KbdGroupProps extends HTMLAttributes<HTMLElement> {
	/** One `Kbd` for each key, with a separator between them if you want one. */
	children: Snippet;
}
