import type { OwnRadioGroupProps, RadioGroupHandle } from '@jannabiforever/headless-ui/radio-group';
import type { Snippet } from 'svelte';
import type { HTMLAttributes, HTMLInputAttributes } from 'svelte/elements';

type Of<Value extends string> = RadioGroupHandle<Value> | RadioGroupHandle<Value, undefined>;

export interface RadioGroupProps<Value extends string>
	extends Omit<HTMLAttributes<HTMLDivElement>, keyof OwnRadioGroupProps<Value> | 'role'>,
		OwnRadioGroupProps<Value> {
	/** What `useRadioGroup` returned. */
	of: Of<Value>;
	children: Snippet;
}

/** The group holds the name, the form, the choice and `required`. */
export interface RadioProps<Value extends string>
	extends Omit<
		HTMLInputAttributes,
		| 'type'
		| 'role'
		| 'name'
		| 'form'
		| 'value'
		| 'checked'
		| 'defaultChecked'
		| 'defaultchecked'
		| 'required'
		| 'onchange'
		| 'children'
		| 'aria-invalid'
	> {
	/** What `useRadioGroup` returned, the same as on the group. */
	of: Of<Value>;
	value: NoInfer<Value>;
}
