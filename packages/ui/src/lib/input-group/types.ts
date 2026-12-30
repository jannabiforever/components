import type { AddonPress } from '@jannabiforever/headless-ui/input-group';
import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';
import type { ButtonProps, IconButtonProps } from '../button/index.js';
import type { InputProps, NumberInputProps } from '../input/index.js';
import type { TextareaProps } from '../textarea/index.js';

/** `inline` is beside the control, `block` is a row above or below it. */
export type InputGroupAlign = 'inline-start' | 'inline-end' | 'block-start' | 'block-end';

export type InputGroupButtonSize = 'xs' | 'sm';

/** Holds one control and its addons. */
export interface InputGroupProps extends HTMLAttributes<HTMLDivElement> {
	children: Snippet;
}

/**
 * `align` decides where it is shown, wherever it is in the markup. Tab follows the markup, so write
 * addons with buttons in the order they are shown.
 */
export interface InputGroupAddonProps extends HTMLAttributes<HTMLDivElement> {
	children: Snippet;
	/** `inline-start` unless you say otherwise. */
	align?: InputGroupAlign | undefined;
	/** What pressing it does, away from its buttons and links. `focus-control` unless you say otherwise. */
	press?: AddonPress | undefined;
}

export interface InputGroupTextProps extends HTMLAttributes<HTMLSpanElement> {
	children: Snippet;
}

/** An Input without its own box. */
export type InputGroupInputProps = InputProps;

/** A NumberInput without its own box. */
export type InputGroupNumberInputProps = NumberInputProps;

/** A Textarea without its own box. */
export type InputGroupTextareaProps = TextareaProps;

/** A Button that is small and `ghost` unless you say otherwise. */
export type InputGroupButtonProps = Omit<ButtonProps, 'size'> & {
	size?: InputGroupButtonSize | undefined;
};

/** An IconButton that is small and `ghost` unless you say otherwise. */
export type InputGroupIconButtonProps = Omit<IconButtonProps, 'size'> & {
	size?: InputGroupButtonSize | undefined;
};
