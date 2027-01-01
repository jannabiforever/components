import type { HTMLTextareaAttributes } from 'svelte/elements';

/**
 * What decides the height. One choice, because the browser lets them clash: after someone drags the
 * handle, a textarea stops growing with its text.
 *
 * - `content`: grows and shrinks with the text, with no handle.
 * - `drag`: starts at `rows`, with a handle to change the height.
 * - `fixed`: stays at `rows` and scrolls.
 */
export type TextareaSizing = 'content' | 'drag' | 'fixed';

// `cols` is left out because the width always fills the container.
export interface TextareaProps
	extends Omit<
		HTMLTextareaAttributes,
		'value' | 'bind:value' | 'defaultValue' | 'rows' | 'cols' | 'children'
	> {
	value?: string | undefined;
	/** What a form reset goes back to. Without it, that depends on the HTML: see `rules/native-fields.md` in headless-ui. */
	defaultValue?: string | undefined;
	sizing?: TextareaSizing | undefined;
	/** The smallest height, in lines of text. */
	rows?: number | undefined;
	/** The largest height, in lines of text. Longer text scrolls. */
	maxRows?: number | undefined;
}
