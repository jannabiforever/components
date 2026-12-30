import { onDestroy } from 'svelte';
import type { Attachment } from 'svelte/attachments';
import { on } from 'svelte/events';
import { getLayerOwner, getLayerStack, type Layer, type OutsideClick } from '../layers/stack.svelte.js';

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
	readonly onclose?: () => void;
}

/** One showing of a popover. */
class OpenPopover implements Layer {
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
		readonly closed: () => void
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
		return target instanceof Node && (this.panel.contains(target) || this.handle.isTrigger(target));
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
	#panel = $state.raw<HTMLElement>();
	readonly #triggers = new Set<Element>();
	/** The last one opened. It may be closed already. */
	#latest: OpenPopover | undefined;
	#destroyed = false;

	constructor(readonly options: PopoverOptions) {
		onDestroy(() => {
			this.#destroyed = true;
			this.close();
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

	isTrigger(target: Node) {
		return [...this.#triggers].some((trigger) => trigger.contains(target));
	}

	/** Used by `Popover.Content` on its element. */
	mount: Attachment<HTMLElement> = (panel) => {
		if (this.#panel) throw new Error('This popover already has a Popover.Content');
		this.#panel = panel;
		return () => {
			this.close();
			this.#panel = undefined;
		};
	};

	/** Makes a button open and close it: `<button {@attach popover.trigger}>`. */
	trigger: Attachment<HTMLElement> = (node) => {
		this.#triggers.add(node);
		const off = on(node, 'click', () => (this.#isOpenNow() ? this.close() : this.#open(node)));
		$effect(() => {
			node.setAttribute('aria-expanded', String(this.isOpen));
			if (this.#panel) node.setAttribute('aria-controls', this.#panel.id);
			else node.removeAttribute('aria-controls');
		});
		return () => {
			off();
			this.#triggers.delete(node);
		};
	};

	/**
	 * Opens it from whatever has focus. Popovers above the layer it is opened from close first.
	 *
	 * Does nothing if it is open already, or after its component is destroyed.
	 */
	open = () => this.#open(document.activeElement);

	/** Closes it, and first everything that is above it. */
	close = () => {
		if (this.#latest) this.#stack.close(this.#latest);
	};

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
		const popover = new OpenPopover(this, panel, opener, () => {
			this.#latest = undefined;
			this.options.onclose?.();
		});
		this.#latest = popover;
		this.#stack.open(popover, this.#owner(), opener);
	}
}

/** Call it while a component initialises, below a `Dialog.Provider`. */
export function usePopover(options: PopoverOptions) {
	return new PopoverHandle(options);
}
