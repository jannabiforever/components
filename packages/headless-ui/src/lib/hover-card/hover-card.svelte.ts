import type { Attachment } from 'svelte/attachments';
import type { HTMLAttributes } from 'svelte/elements';
import { on } from 'svelte/events';
import type { AnchoredOptions } from '../anchored/anchored.js';
import { createOpenDelay, type OpenDelay, type OpenDelayOptions } from '../open-delay/index.js';
import { runPopupRule } from '../open-delay/popup-rules.js';
import { closeDelayRules, hoverCardRules, type HoverCardEvent } from './rules.js';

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
		const selection = () => (this.#hasSelection ? 'text-selected' : 'no-selection');
		this.#delay = createOpenDelay({
			get openDelay() {
				return options.openDelay;
			},
			get closeDelay() {
				return closeDelayRules[selection()] === 'never' ? NEVER : options.closeDelay;
			},
			group: null
		});
	}

	#send(event: HoverCardEvent) {
		runPopupRule(hoverCardRules, this.#delay, event);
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
			if (has) this.#send('selection:made');
			else if (had) {
				this.#send(this.#isInUse() ? 'selection:cleared-in-use' : 'selection:cleared-unused');
			}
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
		this.#send('focus:returned');
	};

	/**
	 * Shows the card for an element, usually a link: `<a href="/ada" {@attach card.trigger}>`.
	 *
	 * Pressing it does what it always does, and closes the card. Touch does not open the card, so
	 * put nothing in it that people cannot find elsewhere, such as behind the link.
	 */
	trigger: Attachment<HTMLElement> = (node) => {
		const off = this.#delay.trigger(node);
		const offs = [
			on(node, 'pointerdown', () => this.#send('trigger:pointerdown')),
			on(node, 'click', () => this.#send('trigger:click'))
		];
		// Not a description: that would read out the whole card. Not `aria-expanded`: that would say
		// that a press opens it.
		$effect(() => {
			if (!this.isOpen || this.#contentId === undefined) return;
			node.setAttribute('aria-details', this.#contentId);
			return () => node.removeAttribute('aria-details');
		});
		return () => {
			off?.();
			for (const off of offs) off();
		};
	};
}

/** Call it while a component initialises. It needs no provider. */
export function useHoverCard(options: HoverCardOptions) {
	return new HoverCardHandle(options);
}
