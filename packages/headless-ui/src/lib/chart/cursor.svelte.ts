import type { Attachment } from 'svelte/attachments';
import { on } from 'svelte/events';
import {
	idleCursor,
	nextCursor,
	stepForKey,
	type ChartEscape,
	type CursorAxis,
	type CursorEvent,
	type CursorState
} from './cursor-rules.js';
import type { Point } from './paths.js';

export interface ChartCursorOptions {
	/** How many points the chart has now. */
	count: () => number;
	axis: () => CursorAxis;
	escape: () => ChartEscape;
	/** The point at a position inside the element, or null where there is none. */
	locate: (position: Point) => number | null;
}

/** Follows the pointer and the keyboard over one chart. Put `attach` on its focusable element. */
export class ChartCursor {
	readonly #options: ChartCursorOptions;
	#state = $state.raw<CursorState>(idleCursor);

	constructor(options: ChartCursorOptions) {
		this.#options = options;
	}

	get state(): CursorState {
		return this.#state;
	}

	/** The active point, or null. A point that the data no longer has is not active. */
	get index(): number | null {
		const state = this.#state;
		return state.status !== 'idle' && state.index < this.#options.count() ? state.index : null;
	}

	/** Where the keyboard is or would start: what a screen reader should read. */
	get readingIndex(): number {
		const state = this.#state;
		const index = state.status === 'idle' ? (state.last ?? 0) : state.index;
		return Math.max(0, Math.min(this.#options.count() - 1, index));
	}

	send(event: CursorEvent): void {
		this.#state = nextCursor(this.#state, event, this.#options.count());
	}

	readonly attach: Attachment<HTMLElement> = (element) => {
		const point = (event: PointerEvent) => {
			const box = element.getBoundingClientRect();
			const index = this.#options.locate({ x: event.clientX - box.left, y: event.clientY - box.top });
			this.send(index === null ? { type: 'leave' } : { type: 'point', index });
		};
		const off = [
			on(element, 'pointermove', point),
			on(element, 'pointerdown', point),
			on(element, 'pointerleave', (event) => {
				// A finger always "leaves" when lifted. Keep what was tapped, so it can be read.
				if (event.pointerType !== 'touch') this.send({ type: 'leave' });
			}),
			on(document, 'pointerdown', (event) => {
				if (!event.composedPath().includes(element)) this.send({ type: 'leave' });
			}),
			on(element, 'focus', () => this.send({ type: 'focus' })),
			on(element, 'blur', () => this.send({ type: 'blur' })),
			on(element, 'keydown', (event) => {
				if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
				if (event.key === 'Escape') {
					if (this.index === null) return;
					if (this.#options.escape() === 'cursor') event.preventDefault();
					this.send({ type: 'dismiss' });
					return;
				}
				const step = stepForKey(this.#options.axis(), event.key);
				if (step === undefined) return;
				event.preventDefault();
				this.send({ type: 'step', step });
			})
		];
		return () => off.forEach((remove) => remove());
	};
}
