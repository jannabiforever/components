import { createContext, onDestroy } from 'svelte';
import type { Attachment } from 'svelte/attachments';
import type { HTMLAttributes } from 'svelte/elements';
import { on } from 'svelte/events';
import type { AnchoredOptions } from '../anchored/anchored.js';
import type { PopoverCloseCause, PopoverClosing } from '../layers/close-rules.js';
import {
	getLayerOwner,
	getLayerStack,
	type OutsideClick,
	type PopoverLayer
} from '../layers/stack.svelte.js';

/** Neither has a default, so that what the popover does by itself is written where it is used. */
export interface PopoverOptions {
	/**
	 * - `close`: a click outside closes it
	 * - `stay`: only Escape or the app closes it, and layers below it stay as well
	 */
	readonly outsideClick: OutsideClick;
	/**
	 * - `stay`: focus stays where it is, and Tab goes into the popover
	 * - `move`: focus goes to the popover itself, so that a screen reader reads it out
	 *
	 * An element inside with `autofocus` takes focus either way.
	 */
	readonly focusOnOpen: 'stay' | 'move';
	/** Runs once for each time it was open, however it closed. */
	readonly onclose?: ((cause: PopoverCloseCause) => void) | undefined;
}

/** What `Popover.Content` puts on its element, and where that goes. */
export type PopoverAttributes = Omit<
	HTMLAttributes<HTMLDivElement>,
	'children' | 'popover' | 'tabindex'
> &
	Omit<AnchoredOptions, 'anchor'>;

/** One showing of a popover. */
class OpenPopover implements PopoverLayer {
	readonly kind = 'popover';
	readonly outsideClick: OutsideClick;
	/** Focus was last seen inside. Still true when the focused element was removed. */
	#focusInside = false;
	readonly #stopWatching: () => void;

	constructor(
		readonly handle: PopoverHandle,
		readonly panel: HTMLElement,
		/** What had focus, or the trigger that was used. Gets focus back. */
		readonly opener: Element | null,
		readonly closed: (closing: PopoverClosing) => void
	) {
		this.outsideClick = handle.options.outsideClick;
		const watch = ({ target }: Event) => {
			this.#focusInside = target instanceof Node && panel.contains(target);
		};
		const offs = [
			on(document, 'focusin', watch, { capture: true }),
			on(document, 'pointerdown', watch, { capture: true })
		];
		this.#stopWatching = () => offs.forEach((off) => off());
	}

	contains(target: EventTarget | null) {
		return target instanceof Node && (this.panel.contains(target) || this.handle.isPart(target));
	}

	show() {
		const { panel, opener } = this;
		// The source puts it right after the opener in Tab order, wherever it is in the document.
		panel.showPopover(opener instanceof HTMLElement ? { source: opener } : undefined);
		if (this.handle.options.focusOnOpen === 'move' && !panel.contains(document.activeElement)) {
			panel.focus();
		}
	}

	/** Browsers give focus back only for some popovers, and never for a removed one. */
	hide() {
		this.#stopWatching();
		const { panel, opener } = this;
		const active = document.activeElement;
		const hadFocus =
			panel.contains(active) || ((!active || active === document.body) && this.#focusInside);
		if (panel.matches(':popover-open')) panel.hidePopover();
		if (hadFocus && opener instanceof HTMLElement) opener.focus();
	}
}

/** One popover. It closes when the component that created it, or its content, is destroyed. */
export class PopoverHandle {
	readonly #stack = getLayerStack();
	readonly #owner = getLayerOwner();
	/** Not state: `mount` both reads and writes it. */
	#panel: HTMLElement | undefined;
	#panelId = $state.raw<string>();
	#anchor: Element | undefined;
	readonly #triggers = new Set<Element>();
	readonly #parts = new Set<Element>();
	/** The ids of the title and description, while they are rendered. */
	labelledby = $state.raw<string>();
	describedby = $state.raw<string>();
	/** The last one opened. It may be closed already. */
	#latest: OpenPopover | undefined;
	#destroyed = false;

	constructor(readonly options: PopoverOptions) {
		onDestroy(() => {
			this.#destroyed = true;
			this.closeFor('app:removed');
		});
	}

	/** Set only while it is open. */
	get current() {
		return this.#stack.layers.find(
			(layer): layer is OpenPopover => layer instanceof OpenPopover && layer.handle === this
		);
	}

	get isOpen() {
		return this.current !== undefined;
	}

	/** Whether an element outside the content still counts as inside: a trigger or a `part`. */
	isPart(target: Node) {
		return [...this.#triggers, ...this.#parts].some((part) => part.contains(target));
	}

	/** Used by `Popover.Content` on its element. */
	mount: Attachment<HTMLElement> = (panel) => {
		if (this.#panel) throw new Error('This popover already has a Popover.Content');
		this.#panel = panel;
		this.#panelId = panel.id;
		return () => {
			this.closeFor('app:removed');
			this.#panel = undefined;
			this.#panelId = undefined;
		};
	};

	/** Makes a button open and close it: `<button {@attach popover.trigger}>`. */
	trigger: Attachment<HTMLElement> = (node) => {
		this.#triggers.add(node);
		const off = on(node, 'click', () => 
			this.#isOpenNow() ? this.closeFor('user:trigger') : this.#open(node)
		);
		$effect(() => {
			node.setAttribute('aria-expanded', String(this.isOpen));
			if (this.#panelId) node.setAttribute('aria-controls', this.#panelId);
			else node.removeAttribute('aria-controls');
		});
		return () => {
			off();
			this.#triggers.delete(node);
		};
	};

	/** Makes a click on this element count as inside, such as the text field of a combobox. */
	part: Attachment = (node) => {
		this.#parts.add(node);
		return () => {
			this.#parts.delete(node);
		};
	};

	/** Puts the popover next to this element instead of the trigger. */
	anchor: Attachment = (node) => {
		this.#anchor = node;
		return () => {
			if (this.#anchor === node) this.#anchor = undefined;
		};
	};

	/** What it is shown next to: the `anchor`, the trigger that was used, or the first trigger. */
	get anchorElement() {
		const opener = this.#latest?.opener;
		if (this.#anchor) return this.#anchor;
		if (opener && this.#triggers.has(opener)) return opener;
		const [trigger] = this.#triggers;
		return trigger ?? (opener === document.body ? undefined : opener);
	}

	/**
	 * Opens it from whatever has focus. Popovers above the layer it is opened from close first.
	 *
	 * Does nothing if it is open already, or after its component is destroyed.
	 */
	open = () => this.#open(document.activeElement);

	/** Closes it, and first everything that is above it. */
	close = () => this.closeFor('app:close');

	/** For the parts of a popover, which know why it closes. Apps use `close`. */
	closeFor(cause: PopoverCloseCause) {
		if (this.#latest) this.#stack.close(this.#latest, { cause });
	}

	/** Unlike `isOpen`, right even while a component is being destroyed. */
	#isOpenNow() {
		return this.#latest !== undefined;
	}

	#open(opener: Element | null) {
		if (this.#destroyed || this.#isOpenNow()) return;
		const panel = this.#panel;
		if (!panel) throw new Error('This popover has no mounted Popover.Content to show');
		// The browser would show it above the dialog, but no one could click or focus it.
		const dialog = this.#stack.layers.findLast((layer) => layer.kind === 'dialog');
		if (dialog && !dialog.contains(panel)) {
			throw new Error('Put Popover.Content inside the open dialog to show it above that dialog');
		}
		const popover = new OpenPopover(this, panel, opener, ({ cause }) => {
			this.#latest = undefined;
			this.options.onclose?.(cause);
		});
		this.#latest = popover;
		this.#stack.open(popover, this.#owner(), opener);
	}
}

/** The popover whose content the calling component is in. */
export const [getContentPopover, setContentPopover] = createContext<PopoverHandle>();

/** Call it while a component initialises, below a `Dialog.Provider`. */
export function usePopover(options: PopoverOptions) {
	return new PopoverHandle(options);
}
