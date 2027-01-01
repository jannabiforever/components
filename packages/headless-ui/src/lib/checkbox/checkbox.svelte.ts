import { untrack } from 'svelte';
import type { Attachment } from 'svelte/attachments';
import { on } from 'svelte/events';
import { inputControl, type InputControlProps, type OwnControlProps } from '../field/index.js';

/** `indeterminate` looks like a dash. Only the app can set it: a click gives true or false. */
export type CheckboxState = boolean | 'indeterminate';

/**
 * The two separate flags of the DOM. Both true is left out: it looks indeterminate but is sent with
 * the form as checked. What the browser does with each state is in rules/checkbox.md.
 */
const flagsOf = (state: CheckboxState) => ({
	checked: state === true,
	indeterminate: state === 'indeterminate'
});

export interface OwnCheckboxProps<State extends CheckboxState = CheckboxState> extends OwnControlProps {
	/** What a form reset goes back to. Without it, the state the checkbox started with. */
	defaultChecked?: State | undefined;
	/** Runs when the user clicks, not when the app sets the state or a form is reset. */
	oncheckedchange?: ((checked: boolean) => void) | undefined;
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
 *
 * `State` is what the app may set: `boolean` for a switch, which has no third state.
 */
export function createCheckbox<State extends CheckboxState = CheckboxState>(
	state: { get: () => State; set: (state: NoInfer<State> | boolean) => void },
	own: () => OwnCheckboxProps<NoInfer<State>>
): { readonly props: CheckboxProps; readonly attach: Attachment<HTMLInputElement> } {
	const control = inputControl(own);
	const first = untrack(state.get);
	const initial = (): State => own().defaultChecked ?? first;

	const write = (input: HTMLInputElement) => void Object.assign(input, flagsOf(state.get()));

	function choose(input: HTMLInputElement) {
		const { checked } = input;
		state.set(checked);
		// The app may have refused it, and then nothing else would put the box back.
		write(input);
		own().oncheckedchange?.(checked);
	}

	return {
		get props() {
			return {
				...control.props,
				type: 'checkbox' as const,
				...(typeof document === 'undefined' && { checked: flagsOf(state.get()).checked }),
				defaultChecked: flagsOf(initial()).checked,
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
