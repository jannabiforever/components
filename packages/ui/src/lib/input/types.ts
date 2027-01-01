import type { HTMLInputAttributes } from 'svelte/elements';

/** The types whose value is text. Numbers have NumberInput and files have FileInput. */
export type InputType =
	| 'text'
	| 'search'
	| 'email'
	| 'url'
	| 'tel'
	| 'password'
	| 'date'
	| 'time'
	| 'datetime-local'
	| 'month'
	| 'week';

/** What each component below types itself, or what belongs to a checkbox, radio or button. */
type NotShared =
	| 'type'
	| 'value'
	| 'bind:value'
	| 'defaultValue'
	| 'defaultvalue'
	| 'files'
	| 'bind:files'
	| 'checked'
	| 'bind:checked'
	| 'defaultChecked'
	| 'defaultchecked'
	| 'group'
	| 'bind:group'
	| 'indeterminate'
	| 'bind:indeterminate'
	| 'alt'
	| 'src'
	| 'width'
	| 'height'
	| 'formaction'
	| 'formenctype'
	| 'formmethod'
	| 'formnovalidate'
	| 'formtarget'
	// The width always fills the container.
	| 'size'
	| 'children';

type FileOnly = 'accept' | 'capture' | 'webkitdirectory';
type TextOnly = 'dirname' | 'maxlength' | 'minlength' | 'pattern';
type Typed = 'autocomplete' | 'list' | 'max' | 'min' | 'placeholder' | 'readonly' | 'step';

export interface InputProps extends Omit<HTMLInputAttributes, NotShared | FileOnly> {
	/** `text` unless you say otherwise. */
	type?: InputType | undefined;
	value?: string | undefined;
	/** What a form reset goes back to. Without it, that depends on the HTML: see `rules/native-fields.md` in headless-ui. */
	defaultValue?: string | undefined;
}

export interface NumberInputProps
	extends Omit<
		HTMLInputAttributes,
		NotShared | FileOnly | TextOnly | 'multiple' | 'min' | 'max' | 'step'
	> {
	/** `null` while the input is empty or holds something that is not a number. */
	value?: number | null | undefined;
	/** What a form reset goes back to. Without it, that depends on the HTML: see `rules/native-fields.md` in headless-ui. */
	defaultValue?: number | undefined;
	min?: number | undefined;
	max?: number | undefined;
	/** `any` allows every fraction. Without it only whole steps from `min` are valid. */
	step?: number | 'any' | undefined;
}

export interface FileInputProps extends Omit<HTMLInputAttributes, NotShared | TextOnly | Typed> {
	/** Set it to `null` to clear the choice. After a form reset it is an empty list. */
	files?: FileList | null | undefined;
}
