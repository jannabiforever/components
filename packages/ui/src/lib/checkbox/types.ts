import type { CheckboxState, OwnCheckboxProps } from '@jannabiforever/headless-ui/checkbox';
import type { HTMLInputAttributes } from 'svelte/elements';

// `state` replaces `checked` and `indeterminate`. `readonly` does nothing on a checkbox.
export interface CheckboxProps
	extends Omit<
			HTMLInputAttributes,
			| keyof OwnCheckboxProps
			| 'type'
			| 'role'
			| 'aria-checked'
			| 'checked'
			| 'bind:checked'
			| 'defaultChecked'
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
	/** Use `bind:state`. Starts as `defaultState`, or else unchecked. */
	state?: CheckboxState | undefined;
	/** Sent with the form under `name` while checked. Without it, the browser sends "on". */
	value?: string | undefined;
}
