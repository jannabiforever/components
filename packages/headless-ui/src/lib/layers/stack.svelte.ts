import { createContext } from 'svelte';
import { countClosedByEscape, type EscapeRules, type LayerKind } from './rules.js';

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

	/** Does nothing if it is closed already. */
	close(layer: Layer, result?: unknown) {
		if (!this.#open.includes(layer)) return;
		this.#set(this.#open.filter((other) => other !== layer));
		layer.hide();
		layer.closed(result);
	}

	/**
	 * Decides Escape here instead of leaving it to the browser. Other ways to ask for a close, such
	 * as the Android back gesture, send no key and still follow the browser.
	 */
	onkeydown(event: KeyboardEvent) {
		// While composing text, Escape belongs to the input method.
		if (event.key !== 'Escape' || event.isComposing || event.defaultPrevented) return;
		if (this.#open.length === 0) return;
		event.preventDefault();
		if (event.repeat) return;
		const kinds = this.#open.map((layer) => layer.kind);
		const closing = this.#open.slice(-countClosedByEscape(this.#rules(), kinds));
		// Top first, so that focus goes back the way it came.
		for (const layer of closing.toReversed()) this.close(layer);
	}

	#set(layers: readonly Layer[]) {
		this.#open = layers;
		this.#shown = layers;
	}
}

const [getLayerStack, setLayerStack, hasLayerStack] = createContext<LayerStack>();
export { getLayerStack };

/** Lives as long as the calling component. A second one below it would not see the first. */
export function provideLayerStack(rules: () => EscapeRules) {
	if (hasLayerStack()) throw new Error('There is already a Dialog.Provider above this one');
	return setLayerStack(new LayerStack(rules));
}
