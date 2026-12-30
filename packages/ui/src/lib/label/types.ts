import type { Snippet } from 'svelte';
import type { HTMLLabelAttributes } from 'svelte/elements';

/** Inside a Field, use `FieldLabel` instead: the Field finds the control by itself. */
export interface LabelProps extends HTMLLabelAttributes {
	children: Snippet;
	/**
	 * The `id` of the control this names, or `null` when the control is inside the label. Required,
	 * because a label tied to nothing looks right but names nothing and ignores clicks.
	 */
	for: string | null;
	/**
	 * Dims the text to match a disabled control. It does not disable the control. A label with the
	 * control inside dims by itself.
	 */
	disabled?: boolean | undefined;
}
