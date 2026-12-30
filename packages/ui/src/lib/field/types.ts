import type { FieldOptions, FieldSetOptions, OwnLabelProps } from '@jannabiforever/headless-ui/field';
import type { Snippet } from 'svelte';
import type {
	HTMLAttributes,
	HTMLFieldsetAttributes,
	HTMLLabelAttributes
} from 'svelte/elements';

/** `responsive` is vertical in a narrow FieldGroup and horizontal in a wide one. */
export type FieldOrientation = 'vertical' | 'horizontal' | 'responsive';
/** `card` draws a border and makes the whole area click the label. */
export type FieldVariant = 'plain' | 'card';
export type FieldLegendVariant = 'legend' | 'label';
/** How a screen reader announces a new message: when it is idle, at once, or not at all. */
export type FieldErrorLive = 'polite' | 'assertive' | 'off';

export interface FieldProps extends HTMLAttributes<HTMLDivElement>, FieldOptions {
	children: Snippet;
	orientation?: FieldOrientation | undefined;
	variant?: FieldVariant | undefined;
}

export interface FieldSetProps
	extends Omit<HTMLFieldsetAttributes, keyof FieldSetOptions>,
		FieldSetOptions {
	children: Snippet;
}

export interface FieldLegendProps extends HTMLAttributes<HTMLLegendElement> {
	children: Snippet;
	/** `label` is smaller, for a FieldSet inside another. */
	variant?: FieldLegendVariant | undefined;
}

export interface FieldGroupProps extends HTMLAttributes<HTMLDivElement> {
	children: Snippet;
}

export interface FieldContentProps extends HTMLAttributes<HTMLDivElement> {
	children: Snippet;
}

export interface FieldLabelProps extends Omit<HTMLLabelAttributes, 'for' | 'onclick'>, OwnLabelProps {
	children: Snippet;
}

export interface FieldTitleProps extends HTMLAttributes<HTMLDivElement> {
	children: Snippet;
}

export interface FieldDescriptionProps extends HTMLAttributes<HTMLParagraphElement> {
	children: Snippet;
}

export interface FieldSeparatorProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
	/** Text in the middle of the line, such as "or". */
	children?: Snippet | undefined;
}

/** The messages come from `invalid` on the Field or FieldSet, so it takes no content. */
export interface FieldErrorProps
	extends Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'aria-live' | 'role'> {
	live?: FieldErrorLive | undefined;
}
