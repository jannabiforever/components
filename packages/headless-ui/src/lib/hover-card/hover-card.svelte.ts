import type { Attachment } from 'svelte/attachments';
import type { HTMLAttributes } from 'svelte/elements';
import { on } from 'svelte/events';
import type { AnchoredOptions } from '../anchored/anchored.js';
import { createOpenDelay, type OpenDelay, type OpenDelayOptions } from '../open-delay/index.js';

/**
 * Neither delay has a default. Cards take no turns, so there is no `group`: in one, the pointer
 * would open the card of every link that it crosses on the way to the open card.
 */
export type HoverCardOptions = Omit<OpenDelayOptions, 'group'>;

/** What `HoverCard.Content` puts on its element, and where that goes. */
export type HoverCardAttributes = Omit<
	HTMLAttributes<HTMLDivElement>,
	'children' | 'popover' | 'tabindex'
> &
	Omit<AnchoredOptions, 'anchor'>;

/** The longest that a timer can wait, 24 days. */
const NEVER = 2 ** 31 - 1;

/** One card. It closes when the component that created it is destroyed. */
export class HoverCardHandle {
	readonly #delay: OpenDelay;
	#panel: HTMLElement | undefined;
	#contentId = $state.raw<string>();

	constructor(options: HoverCardOptions) {
		const hasSelection = () => this.#hasSelection;
		this.#delay = createOpenDelay({
			get openDelay() {
				return options.openDelay;
			},
			get closeDelay() {
				return hasSelection() ? NEVER : options.closeDelay;
			},
			group: null
		});
	}

	get isOpen() {
		return this.#delay.isOpen;
	}

	/** What it is shown next to: the trigger that was used last. */
	get anchorElement() {
		return this.#delay.triggerElement;
	}

	/** Whether text is selected from inside the card. */
	get #hasSelection() {
		const selection = document.getSelection();
		return !!selection && !selection.isCollapsed && !!this.#panel?.contains(selection.anchorNode);
	}

	/** Used by `HoverCard.Content` on its element. */
	mount: Attachment<HTMLElement> = (panel) => {
		if (this.#panel) throw new Error('This hover card already has a HoverCard.Content');
		this.#panel = panel;
		this.#contentId = panel.id;
		const off = this.#delay.popup(panel);
		return () => {
			off?.();
			this.#delay.close();
			this.#panel = undefined;
			this.#contentId = undefined;
		};
	};

	/**
	 * Used by `HoverCard.Content` while it is open. Selected text keeps it open, so that the pointer
	 * can leave during the selection, and the text can still be copied.
	 */
	watchSelection = () => {
		let had = false;
		return on(document, 'selectionchange', () => {
			const has = this.#hasSelection;
			// The pointer may have left before the browser reported the selection.
			if (has) this.#delay.open();
			else if (had && !this.#isInUse()) this.#delay.close();
			had = has;
		});
	};

	#isInUse() {
		return [this.#panel, this.anchorElement].some((node) =>
			node?.matches(':hover, :focus-visible, :has(:focus-visible)')
		);
	}

	/** Used by `HoverCard.Content` when it closes, while the focused element is still in it. */
	returnFocus = () => {
		if (!this.#panel?.contains(document.activeElement)) return;
		this.anchorElement?.focus();
		// Focus that arrives there would open it again.
		this.#delay.close();
	};

	/**
	 * Shows the card for an element, usually a link: `<a href="/ada" {@attach card.trigger}>`.
	 *
	 * Pressing it does what it always does, and closes the card. Touch does not open the card, so
	 * put nothing in it that people cannot find elsewhere, such as behind the link.
	 */
	trigger: Attachment<HTMLElement> = (node) => {
		const off = this.#delay.trigger(node);
		const offClick = on(node, 'click', this.#delay.close);
		// Not a description: that would read out the whole card. Not `aria-expanded`: that would say
		// that a press opens it.
		$effect(() => {
			if (!this.isOpen || this.#contentId === undefined) return;
			node.setAttribute('aria-details', this.#contentId);
			return () => node.removeAttribute('aria-details');
		});
		return () => {
			off?.();
			offClick();
		};
	};
}

/** Call it while a component initialises. It needs no provider. */
export function useHoverCard(options: HoverCardOptions) {
	return new HoverCardHandle(options);
}
