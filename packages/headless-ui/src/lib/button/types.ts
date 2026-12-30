import type { HTMLButtonAttributes } from 'svelte/elements';
import type { PressOptions } from '../press.svelte.js';

/** What the button does to the form it belongs to. */
export type ButtonType = 'button' | 'submit' | 'reset';

/**
 * Everything a native `<button>` takes, plus the press handlers.
 *
 * While the button should look pressed it has a `data-pressed` attribute. It goes away when the
 * pointer moves off, and comes back with it. Enter presses at once, so it has no pressed look.
 */
export type ButtonProps = Omit<HTMLButtonAttributes, 'type' | keyof PressOptions> &
	PressOptions<HTMLButtonElement> & {
		/**
		 * `'button'` unless you say otherwise. A plain `<button>` in a form submits it when `type` is
		 * missing, so here submitting has to be asked for.
		 */
		type?: ButtonType | undefined;
	};
