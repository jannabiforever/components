import type { Snippet } from 'svelte';
import type { HTMLButtonAttributes } from 'svelte/elements';

/**
 * There is no `onclick`, because the answer arrives from `open`. To hold the answer back, such as
 * until a name is typed, use `disabled`.
 */
export type AnswerProps = Omit<HTMLButtonAttributes, 'type' | 'onclick' | 'children'> & {
	children: Snippet;
};
