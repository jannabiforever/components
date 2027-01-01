import { createContext } from 'svelte';
import { layersOf, nextScene, type EscapeRules } from '../layer-model.js';
import type { StackClosing } from './close-rules.js';

/** What a click outside a layer does to it. It never reaches layers below one that stays. */
export type OutsideClick = 'close' | 'stay';

interface LayerBase {
	/** Whether an element belongs to it, so that a click there is not outside. */
	contains(target: EventTarget | null): boolean;
	/** Takes it off the screen and gives focus back. Called once, by the stack. */
	hide(): void;
}

/** A click outside never reaches the page under it, so the stack never closes it for one. */
export interface DialogLayer extends LayerBase {
	readonly kind: 'dialog';
	readonly outsideClick: 'stay';
	/**
	 * Called once, after `hide`. A property and not a method, so that a layer which does not take
	 * every cause the stack can give does not compile.
	 */
	readonly closed: (closing: StackClosing<'dialog'>) => void;
}

export interface PopoverLayer extends LayerBase {
	readonly kind: 'popover';
	readonly outsideClick: OutsideClick;
	readonly closed: (closing: StackClosing<'popover'>) => void;
}

/** One open layer. */
export type Layer = DialogLayer | PopoverLayer;

/** Every open layer of every kind, so that they agree on which one is on top. */
export class LayerStack {
	/**
	 * Decisions read this plain copy. While a component is being destroyed, Svelte gives its cleanup
	 * the old value of state, so a layer closed a moment ago would look open and come back.
	 */
	#open: readonly Layer[] = [];
	#shown = $state.raw(this.#open);
	#pressed: { readonly on: Layer | undefined } | undefined;
	readonly #ignored = new Set<Element>();
	readonly #rules: () => EscapeRules;

	constructor(rules: () => EscapeRules) {
		this.#rules = rules;
	}

	/** From bottom to top. For rendering. */
	get layers() {
		return this.#shown;
	}

	/**
	 * Popovers above the layer it is opened from close first. That is the focused layer, or the one
	 * whose content owns it: a popover's content can open something while focus is still on the page,
	 * and Safari does not focus a clicked button.
	 */
	open(layer: Layer, owner: Layer | undefined, opener: Element | null = document.activeElement) {
		const from = Math.max(this.#indexOf(this.layerOf(opener)), this.#indexOf(owner));
		while (this.#open.length - 1 > from) {
			const top = this.#open.at(-1);
			if (top?.kind !== 'popover') break;
			this.close(top, { cause: 'layers:other-opened' });
		}
		this.#set([...this.#open, layer]);
	}

	/**
	 * Closes the layers above it first, top first: the page stays inert under an upper dialog, so
	 * focus could not go back. Does nothing if it is closed already.
	 *
	 * `closing` has to be one that this layer takes.
	 */
	close<Closing>(
		layer: Layer & { readonly closed: (closing: Closing) => void },
		closing: NoInfer<Closing>
	) {
		const index = this.#open.indexOf(layer);
		if (index < 0) return;
		for (const above of this.#open.slice(index + 1).toReversed()) {
			this.#closeFor(above, 'layers:below-closed');
		}
		// Closing those runs code of the app, which may have closed this one.
		if (!this.#open.includes(layer)) return;
		this.#set(this.#open.filter((other) => other !== layer));
		layer.hide();
		layer.closed(closing);
	}

	/** For a cause that any kind of layer takes. Each kind is checked against its own causes. */
	#closeFor(layer: Layer, cause: (StackClosing<'dialog'> & StackClosing<'popover'>)['cause']) {
		if (layer.kind === 'dialog') this.close(layer, { cause });
		else this.close(layer, { cause });
	}

	/** The highest layer that an element belongs to, or `undefined` for the page. */
	layerOf(target: EventTarget | null) {
		return this.#open.findLast((layer) => layer.contains(target));
	}

	/**
	 * Makes a press on this element neither inside nor outside any layer, such as on a toast above
	 * them. If either end of a press is on it, that press closes nothing. Returns how to undo it.
	 */
	ignorePressesOn(element: Element) {
		this.#ignored.add(element);
		return () => void this.#ignored.delete(element);
	}

	#ignores({ target }: Event) {
		return target instanceof Node && [...this.#ignored].some((element) => element.contains(target));
	}

	/** Remembers where a press started: selecting text and releasing outside is no outside click. */
	onpointerdown(event: PointerEvent) {
		this.#pressed =
			event.isPrimary && !this.#ignores(event) ? { on: this.layerOf(event.target) } : undefined;
	}

	/**
	 * The press going on closes nothing when it ends. For a layer that closes as soon as the press
	 * starts, and does not want the layers below it to close as well.
	 */
	ignorePress() {
		this.#pressed = undefined;
	}

	/** Scrolling by touch sends no `pointerup`, so it closes nothing. */
	onpointerup(event: PointerEvent) {
		if (!event.isPrimary) return;
		const pressed = this.#pressed;
		this.#pressed = undefined;
		if (this.#ignores(event)) return;
		const clicked = this.layerOf(event.target);
		if (!pressed || pressed.on !== clicked) return;
		for (
			let top = this.#open.at(-1);
			top && top !== clicked && top.outsideClick === 'close';
			top = this.#open.at(-1)
		) {
			this.close(top, { cause: 'user:outside' });
		}
	}

	/** Decides Escape here instead of leaving it to the browser. */
	onkeydown(event: KeyboardEvent) {
		if (event.key !== 'Escape' || event.defaultPrevented || this.#open.length === 0) return;
		event.preventDefault();
		// While composing text, Escape belongs to the input method. Safari ends the composition before
		// it sends the key, and then only the old key code 229 tells.
		const composing = event.isComposing || event.keyCode === 229;
		if (!event.repeat && !composing) this.#escape('user:escape');
	}

	/**
	 * For the `cancel` event of a layer's own element: the browser asks to close it without a key,
	 * such as for the Android back gesture. If the browser does not let us decide, it closes the
	 * element by itself.
	 */
	oncancel(event: Event) {
		// A file picker inside sends a `cancel` that bubbles up to here.
		if (event.target !== event.currentTarget || !event.cancelable) return;
		event.preventDefault();
		this.#escape('browser:back');
	}

	#escape(cause: 'user:escape' | 'browser:back') {
		const under = this.#open.map((layer) => layer.kind);
		const focus = under.pop();
		if (!focus) return;
		// Which layers close does not depend on where the focus is, so say that it is on top.
		const next = nextScene(this.#rules(), { under, focus, over: [] }, 'escape');
		const closing = this.#open.slice(layersOf(next).length);
		// Top first, so that focus goes back the way it came.
		for (const layer of closing.toReversed()) this.#closeFor(layer, cause);
	}

	/** The page is below every layer. */
	#indexOf(layer: Layer | undefined) {
		return layer ? this.#open.indexOf(layer) : -1;
	}

	#set(layers: readonly Layer[]) {
		this.#open = layers;
		this.#shown = layers;
	}
}

const [getLayerStack, setLayerStack, hasLayerStack] = createContext<LayerStack>();
export { getLayerStack, hasLayerStack };

const [getOwner, setOwner, hasOwner] = createContext<() => Layer | undefined>();

/** Tells everything rendered below the calling component which layer it is in. */
export const provideOwner = (owner: () => Layer | undefined) => setOwner(owner);

/** The layer that the calling component is rendered in. Ask again each time: it opens and closes. */
export const getLayerOwner = (): (() => Layer | undefined) =>
	hasOwner() ? getOwner() : () => undefined;

/** Lives as long as the calling component. A second one below it would not see the first. */
export function provideLayerStack(rules: () => EscapeRules) {
	if (hasLayerStack()) throw new Error('There is already a Dialog.Provider above this one');
	return setLayerStack(new LayerStack(rules));
}
