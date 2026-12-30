import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';

export interface VisuallyHiddenProps extends HTMLAttributes<HTMLSpanElement> {
	/** Text that only assistive technology should read. */
	children: Snippet;
}
