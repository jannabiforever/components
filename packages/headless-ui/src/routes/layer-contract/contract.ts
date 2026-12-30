import { tick } from 'svelte';
import type { EscapeRules, LayerKind } from '#lib/layer-model.js';

/** One `Level.svelte` on the screen: the page, or the inside of a layer. */
export interface Level {
	readonly element: HTMLElement;
	open(kind: LayerKind, settled: () => void): void;
	close(kind: LayerKind): void;
	/** Destroys the component that owns the layer, then puts back a new one. */
	remove(kind: LayerKind): Promise<void>;
}

/** What the test sees. A level is named by its path, such as `page/dialog/popover`. */
export interface Snapshot {
	/** Every `open` call so far, oldest first. */
	readonly opened: readonly {
		readonly level: string;
		readonly kind: LayerKind;
		readonly showing: boolean;
		readonly settled: number;
	}[];
	/**
	 * The focused button, such as `page/dialog:popover`. Without a button, such as `page/dialog:`,
	 * focus is elsewhere in that layer. Null if focus is on nothing.
	 */
	readonly focus: string | null;
	/** Elements the browser itself still has open, to catch any that were left behind. */
	readonly native: Readonly<Record<LayerKind, number>>;
}

/** The page's side of `tests/layer-contract.spec.ts`, which finds it as `window.contract`. */
export class Contract {
	readonly levels = new Map<string, Level>();
	#opened: { level: string; kind: LayerKind; settled: number }[] = [];

	constructor(
		readonly kinds: readonly LayerKind[],
		readonly restart: (escape: EscapeRules) => void
	) {}

	async reset(escape: EscapeRules) {
		this.restart(escape);
		await tick();
		this.#opened = [];
		this.focus('page');
	}

	open(from: string, kind: LayerKind) {
		const opening = { level: `${from}/${kind}`, kind, settled: 0 };
		this.#opened.push(opening);
		this.levels.get(from)?.open(kind, () => opening.settled++);
	}

	close(level: string) {
		const [from, kind] = split(level);
		this.levels.get(from)?.close(kind);
	}

	async remove(level: string) {
		const [from, kind] = split(level);
		await this.levels.get(from)?.remove(kind);
	}

	focus(level: string, button?: LayerKind) {
		const selector = button ? `[data-open=${button}]` : 'button';
		this.levels.get(level)?.element.querySelector<HTMLElement>(selector)?.focus();
	}

	async snapshot(): Promise<Snapshot> {
		// Long enough for effects, promises and the events that browsers send a little later.
		await new Promise(requestAnimationFrame);
		await new Promise((resolve) => setTimeout(resolve));

		// Opening a level again replaces the earlier opening.
		const latest = new Set(new Map(this.#opened.map((o) => [o.level, o])).values());
		const active = document.activeElement === document.body ? null : document.activeElement;
		const button = active?.closest<HTMLElement>('[data-open]');
		// After a click on nothing in particular, the element of the layer itself can have focus.
		const level =
			active?.closest<HTMLElement>('[data-level]') ??
			active?.querySelector<HTMLElement>('[data-level]');
		return {
			opened: this.#opened.map((opening) => ({
				...opening,
				showing:
					latest.has(opening) &&
					(this.levels.get(opening.level)?.element.checkVisibility() ?? false)
			})),
			focus: level ? `${level.dataset.level}:${button?.dataset.open ?? ''}` : null,
			native: {
				dialog: document.querySelectorAll('dialog[open]').length,
				popover: document.querySelectorAll(':popover-open').length
			}
		};
	}
}

function split(level: string): [from: string, kind: LayerKind] {
	const at = level.lastIndexOf('/');
	return [level.slice(0, at), level.slice(at + 1) as LayerKind];
}
