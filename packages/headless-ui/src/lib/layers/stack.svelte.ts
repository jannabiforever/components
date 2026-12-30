import { createContext } from 'svelte';
import { layersOf, nextScene, type EscapeRules, type LayerKind } from '../layer-model.js';

/** One open layer. */
export interface Layer {
	readonly kind: LayerKind;
	/** Takes it off the screen and gives focus back. Called once, by the stack. */
	hide(): void;
	/** Called once, after `hide`. `result` is undefined if it was dismissed. */
	closed(result: unknown): void;
}

/** Every open layer of every kind, so that they agree on which one is on top. */
export class LayerStack {
	/**
	 * Decisions read this plain copy. While a component is being destroyed, Svelte gives its cleanup
	 * the old value of state, so a layer closed a moment ago would look open and come back.
	 */
	#open: readonly Layer[] = [];
	#shown = $state.raw(this.#open);
	readonly #rules: () => EscapeRules;

	constructor(rules: () => EscapeRules) {
		this.#rules = rules;
	}

	/** From bottom to top. For rendering. */
	get layers() {
		return this.#shown;
	}

	open(layer: Layer) {
		this.#set([...this.#open, layer]);
	}

	/**
	 * Closes the layers above it first, top first: the page stays inert under an upper dialog, so
	 * focus could not go back. Does nothing if it is closed already.
	 */
	close(layer: Layer, result?: unknown) {
		const index = this.#open.indexOf(layer);
		if (index < 0) return;
		for (const above of this.#open.slice(index + 1).toReversed()) this.close(above);
		this.#set(this.#open.filter((other) => other !== layer));
		layer.hide();
		layer.closed(result);
	}

	/** Decides Escape here instead of leaving it to the browser. */
	onkeydown(event: KeyboardEvent) {
		if (event.key !== 'Escape' || event.defaultPrevented || this.#open.length === 0) return;
		event.preventDefault();
		// While composing text, Escape belongs to the input method. Safari ends the composition before
		// it sends the key, and then only the old key code 229 tells.
		const composing = event.isComposing || event.keyCode === 229;
		if (!event.repeat && !composing) this.#escape();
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
		this.#escape();
	}

	#escape() {
		const under = this.#open.map((layer) => layer.kind);
		const focus = under.pop();
		if (!focus) return;
		// Which layers close does not depend on where the focus is, so say that it is on top.
		const next = nextScene(this.#rules(), { under, focus, over: [] }, 'escape');
		const closing = this.#open.slice(layersOf(next).length);
		// Top first, so that focus goes back the way it came.
		for (const layer of closing.toReversed()) this.close(layer);
	}

	#set(layers: readonly Layer[]) {
		this.#open = layers;
		this.#shown = layers;
	}
}

const [getLayerStack, setLayerStack, hasLayerStack] = createContext<LayerStack>();
export { getLayerStack, hasLayerStack };

/** Lives as long as the calling component. A second one below it would not see the first. */
export function provideLayerStack(rules: () => EscapeRules) {
	if (hasLayerStack()) throw new Error('There is already a Dialog.Provider above this one');
	return setLayerStack(new LayerStack(rules));
}
