import type { HTMLAttributes, HTMLInputAttributes } from 'svelte/elements';

export type SwitchSize = 'sm' | 'default';

// Not all of HTMLInputAttributes: most of it, such as `readonly`, does nothing on a checkbox.
export interface SwitchProps
	extends Omit<HTMLAttributes<HTMLInputElement>, 'role' | 'children' | 'onchange' | 'aria-checked'>,
		Pick<HTMLInputAttributes, 'name' | 'form' | 'disabled'> {
	checked?: boolean | undefined;
	/** What a form reset goes back to. Off when not set, whatever `checked` started as. */
	defaultChecked?: boolean | undefined;
	/** Runs when the user flips it, not when the app sets `checked` or a form is reset. */
	oncheckedchange?: ((checked: boolean) => void) | undefined;
	/** What a form sends under `name` while on, `on` by default. While off it sends nothing. */
	value?: string | undefined;
	/** The form cannot be sent while it is off. */
	required?: boolean | undefined;
	size?: SwitchSize | undefined;
}
