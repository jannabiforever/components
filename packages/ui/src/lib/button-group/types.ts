import type { Snippet } from 'svelte';
import type { HTMLAttributes, HTMLLabelAttributes } from 'svelte/elements';

export type ButtonGroupOrientation = 'horizontal' | 'vertical';

/**
 * For buttons that each do something. For buttons that stay on or off, use a toggle group.
 * Tab goes to every button in turn, as it does outside a group.
 */
export interface ButtonGroupProps
	extends Omit<HTMLAttributes<HTMLDivElement>, 'role' | 'aria-label' | 'aria-labelledby'> {
	/** What the buttons have in common, for people who cannot see that they are joined. */
	label: string;
	orientation?: ButtonGroupOrientation | undefined;
	/** Buttons, inputs and text to join. Groups in here are not joined, but set apart by a gap. */
	children: Snippet;
}

/**
 * A line between two buttons. It follows the direction of the group. Outline buttons have a border
 * already, so they do not need it.
 */
export type ButtonGroupSeparatorProps = Omit<HTMLAttributes<HTMLDivElement>, 'children'>;

export interface ButtonGroupTextProps extends HTMLAttributes<HTMLSpanElement> {
	children: Snippet;
}

/** Looks like `ButtonGroupText`, and names an input in the group. */
export interface ButtonGroupLabelProps extends HTMLLabelAttributes {
	/** The `id` of the input. */
	for: string;
	children: Snippet;
}
