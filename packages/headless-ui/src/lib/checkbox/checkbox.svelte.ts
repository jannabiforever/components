import { untrack } from 'svelte';
import type { Attachment } from 'svelte/attachments';
import { on } from 'svelte/events';
import { inputControl, type InputControlProps, type OwnControlProps } from '../field/index.js';

/**
 * What each state is in the DOM. `checked` and `indeterminate` are two separate flags there. The
 * fourth pair, both true, is left out: it looks indeterminate but is sent with the form as checked.
 *
 * What the browser does with each state is in rules/checkbox.md.
 */
const flags = {
	unchecked: { checked: false, indeterminate: false },
	checked: { checked: true, indeterminate: false },
	indeterminate: { checked: false, indeterminate: true }
} as const satisfies Record<string, Pick<HTMLInputElement, 'checked' | 'indeterminate'>>;

export type CheckboxState = keyof typeof flags;
/** What a user can choose. Only the app can make a checkbox indeterminate. */
export type ChosenState = Exclude<CheckboxState, 'indeterminate'>;

export interface OwnCheckboxProps extends OwnControlProps {
	/** What a form reset goes back to. Without it, the state the checkbox started with. */
	defaultState?: CheckboxState | undefined;
	/** Runs when the user clicks, not when the app sets the state or a form is reset. */
	onchange?: ((state: ChosenState) => void) | undefined;
}

type ChangeEvent = Event & { currentTarget: EventTarget & HTMLInputElement };

export type CheckboxProps = InputControlProps & {
	type: 'checkbox';
	/** Only in server HTML. In the browser, `attach` keeps it in step with the state. */
	checked?: boolean;
	defaultChecked: boolean;
	onchange: (event: ChangeEvent) => void;
};

/**
 * One `<input type="checkbox">`. Call it while creating its component. Spread `props` after the
 * component's own props, and add `attach`.
 */
export function createCheckbox(
	state: { get: () => CheckboxState; set: (state: CheckboxState) => void },
	own: () => OwnCheckboxProps
): { readonly props: CheckboxProps; readonly attach: Attachment<HTMLInputElement> } {
	const control = inputControl(own);
	const first = untrack(state.get);
	const initial = () => own().defaultState ?? first;

	const write = (input: HTMLInputElement) => void Object.assign(input, flags[state.get()]);

	function choose(input: HTMLInputElement) {
		const chosen = input.checked ? 'checked' : 'unchecked';
		state.set(chosen);
		// The app may have refused it, and then nothing else would put the box back.
		write(input);
		own().onchange?.(chosen);
	}

	return {
		get props() {
			return {
				...control.props,
				type: 'checkbox' as const,
				...(typeof document === 'undefined' && { checked: flags[state.get()].checked }),
				defaultChecked: flags[initial()].checked,
				onchange: ({ currentTarget }: ChangeEvent) => choose(currentTarget)
			};
		},
		attach(input) {
			untrack(() => {
				// Clicked in the server's HTML before this code arrived.
				if (input.checked !== input.defaultChecked && state.get() === initial()) choose(input);
			});
			$effect(() => write(input));
			return on(input.ownerDocument, 'reset', (event) => {
				// Later listeners can still cancel the reset. A microtask would run before them when the
				// user, not a script, starts it.
				setTimeout(() => {
					if (event.defaultPrevented || input.form !== event.target) return;
					state.set(initial());
					// The browser resets `checked` but leaves `indeterminate`.
					write(input);
				});
			});
		}
	};
}
