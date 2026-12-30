import type { CheckboxState, OwnCheckboxProps } from '@jannabiforever/headless-ui/checkbox';
import type { HTMLInputAttributes } from 'svelte/elements';

// `checked` holds `indeterminate` too. `readonly` does nothing on a checkbox.
export interface CheckboxProps
	extends Omit<
			HTMLInputAttributes,
			| keyof OwnCheckboxProps
			| 'type'
			| 'role'
			| 'aria-checked'
			| 'onchange'
			| 'checked'
			| 'bind:checked'
			| 'defaultchecked'
			| 'indeterminate'
			| 'bind:indeterminate'
			| 'bind:group'
			| 'value'
			| 'bind:value'
			| 'defaultValue'
			| 'defaultvalue'
			| 'readonly'
			| 'children'
		>,
		OwnCheckboxProps {
	/** Use `bind:checked`. Starts as `defaultChecked`, or else false. */
	checked?: CheckboxState | undefined;
	/** Sent with the form under `name` while checked. Without it, the browser sends "on". */
	value?: string | undefined;
}
