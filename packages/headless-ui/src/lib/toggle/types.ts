import type { ButtonProps } from '../button/index.js';

/**
 * A button that stays on until it is pressed again. It takes everything `Button` takes, except what
 * would make it something else.
 *
 * Two things here sound alike. `on` is the choice, shown as `aria-pressed`. `onpresschange` and
 * `data-pressed` are about being held down right now, as on any button.
 */
export type ToggleProps = Omit<
	ButtonProps,
	'type' | 'role' | 'aria-pressed' | 'aria-checked' | 'aria-disabled'
> & {
	/**
	 * Whether it is on. Off unless you say otherwise.
	 *
	 * - `bind:on={bold}` keeps `bold` in step.
	 * - `on={true}` only sets where it starts, and the toggle keeps its own state after that.
	 * - `bind:on={() => bold, (next) => { ... }}` lets you decide whether a change happens.
	 *
	 * It changes before `onpress` runs, so a handler sees the new value.
	 */
	on?: boolean | undefined;
};
