import type {
	OwnRadioGroupProps,
	RadioGroupHandle,
	RadioGroupRules
} from '@jannabiforever/headless-ui/radio-group';
import type { Snippet } from 'svelte';
import type { HTMLAttributes, HTMLInputAttributes } from 'svelte/elements';

type Of<Value extends string> = RadioGroupHandle<Value> | RadioGroupHandle<Value, undefined>;

export interface RadioGroupProps<Value extends string>
	extends Omit<HTMLAttributes<HTMLDivElement>, keyof OwnRadioGroupProps<Value> | 'role' | 'onchange'>,
		OwnRadioGroupProps<Value> {
	/** What `useRadioGroup` returned. */
	of: Of<Value>;
	/** An arrow key past the last or first radio goes to the other end (the default), or stops. */
	ends?: RadioGroupRules['ends'] | undefined;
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
