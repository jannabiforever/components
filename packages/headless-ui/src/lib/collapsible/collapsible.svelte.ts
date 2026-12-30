import { createAttachmentKey } from 'svelte/attachments';
import type { HTMLAttributes, HTMLButtonAttributes } from 'svelte/elements';
import { press } from '../press.svelte.js';
import { nextCollapsible, type CollapsibleCause } from './rules.js';

export type CollapsibleOptions = {
	/** Whether it is open at the start. Closed unless you say otherwise. */
	open?: boolean | undefined;
	/**
	 * The user cannot open or close it, and find in page does not look inside while it is closed.
	 * The app still can, through `open`. Write it as a getter if it changes:
	 * `{ get disabled() { return saving } }`.
	 */
	readonly disabled?: boolean | undefined;
	/** Runs when the user or the browser opened or closed it, not when the app sets `open`. */
	onopenchange?: ((open: boolean, cause: CollapsibleCause) => void) | undefined;
};

/** Content that a button shows and hides. Make one with `useCollapsible`. */
export class Collapsible {
	/** Assign to it to open or close from the app. */
	open: boolean;
	readonly #panelId: string;
	readonly #options: CollapsibleOptions;
	// Made once, because a new attachment would end a press that is under way.
	readonly #pressKey = createAttachmentKey();
	readonly #press = press<HTMLButtonElement>(() => ({
		onpress: () => this.#send('user:press')
	}));

	constructor(id: string, options: CollapsibleOptions) {
		this.open = $state(options.open ?? false);
		this.#panelId = `${id}-panel`;
		this.#options = options;
	}

	get disabled() {
		return this.#options.disabled ?? false;
	}

	#send(cause: CollapsibleCause) {
		const next = nextCollapsible(this.open ? 'open' : 'closed', cause, this.disabled);
		if (!next) return;
		this.open = next === 'open';
		this.#options.onopenchange?.(this.open, cause);
	}

	/** Spread it on the `<button>`, or on a component that passes its props to one. */
	get trigger() {
		return {
			type: 'button',
			disabled: this.disabled,
			'aria-expanded': this.open,
			'aria-controls': this.#panelId,
			[this.#pressKey]: this.#press
		} satisfies HTMLButtonAttributes;
	}

	/** Spread it on the element with the content. Keep that element in the page while closed. */
	get panel() {
		return {
			id: this.#panelId,
			// Lets find in page and links reach closed content. The browser then removes `hidden`
			// itself, so a disabled one must not have it or it would open anyway.
			hidden: this.open ? undefined : this.disabled ? true : 'until-found',
			onbeforematch: () => this.#send('browser:reveal')
		} satisfies HTMLAttributes<HTMLElement>;
	}
}

/**
 * Content that a button shows and hides.
 *
 * ```svelte
 * <script lang="ts">
 * 	const id = $props.id();
 * 	const files = useCollapsible(id);
 * </script>
 *
 * <button {...files.trigger}>Files</button>
 * <div {...files.panel}>…</div>
 * ```
 *
 * `id` must be unique in the page and the same on the server, such as `$props.id()`. For a second
 * one in the same component, add to it: `${id}-more`.
 */
export function useCollapsible(id: string, options: CollapsibleOptions = {}) {
	return new Collapsible(id, options);
}
