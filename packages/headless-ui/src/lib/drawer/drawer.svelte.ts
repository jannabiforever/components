import { createContext, flushSync } from 'svelte';
import { on } from 'svelte/events';
import type { DialogHandle } from '../dialog/dialog.svelte.js';
import { getLayerStack } from '../layers/stack.svelte.js';
import { dragDrawer, isInside, measure } from './drag.js';
import {
	restingCss,
	restingPx,
	sides,
	translateCss,
	type CloseOrStay,
	type Side,
	type SnapPoint
} from './gesture.js';

export type DrawerOptions<Snap extends SnapPoint> = {
	readonly of: DialogHandle<any, any>;
	readonly side: Side;
	readonly swipe: CloseOrStay;
	readonly outside: CloseOrStay;
	readonly snapPoints: readonly [Snap, ...Snap[]];
	/** Where it rests, one of `snapPoints`. */
	snap: Snap;
};

/** What the parts inside a drawer can do with it. */
export interface DrawerControls {
	/**
	 * What dragging does, for someone who cannot drag. Goes to the next snap point, and after the
	 * last to the first. With only one, closes the drawer if swiping would.
	 */
	step(): void;
}

const [getDrawer, setDrawer] = createContext<DrawerControls>();
export { getDrawer, setDrawer };

/** Turns the element of a dialog into a drawer. */
export class Drawer<Snap extends SnapPoint> implements DrawerControls {
	readonly #stack = getLayerStack();
	readonly #options: DrawerOptions<Snap>;
	/** Pixels off the screen while a pointer has it. */
	#dragged = $state.raw<number>();

	constructor(options: DrawerOptions<Snap>) {
		this.#options = options;
	}

	step() {
		const { of, snapPoints, snap, swipe } = this.#options;
		if (snapPoints.length > 1) {
			this.#options.snap = snapPoints[snapPoints.indexOf(snap) + 1] ?? snapPoints[0];
		} else if (swipe === 'close') of.dismiss();
	}

	get dragging() {
		return this.#dragged !== undefined;
	}

	/** Another dialog or drawer is open on top of it. */
	get covered() {
		const { layers } = this.#stack;
		const { current } = this.#options.of;
		const above = current ? layers.slice(layers.indexOf(current) + 1) : [];
		return above.some((layer) => layer.kind === 'dialog');
	}

	/** Where it is, as a value for the CSS property `translate`. */
	get translate() {
		const { side, snap } = this.#options;
		return translateCss(
			this.#dragged === undefined ? restingCss(snap, side) : `${this.#dragged}px`,
			side
		);
	}

	/** For the `<dialog>` element. */
	attach = (shell: HTMLElement) => {
		const { of } = this.#options;
		const stopDragging = dragDrawer(shell, () => ({
			...this.#options,
			onfollow: (hidden) => {
				this.#dragged = hidden;
			},
			onsettle: (at) => {
				this.#dragged = undefined;
				if (at === undefined) return;
				if (at !== 'closed') {
					this.#options.snap = at;
					return;
				}
				// The exit transition starts inside `dismiss`, so `data-dragging` must be gone by then.
				flushSync();
				of.dismiss();
			}
		}));

		/** Both ends of a click must be outside, so selecting text past the edge does not close it. */
		let downOutside = false;
		const isOutside = (event: MouseEvent) => event.target === shell && !isInside(shell, event);
		const off = [
			on(shell, 'pointerdown', (event) => {
				// An open popover on top takes the click for itself.
				downOutside = isOutside(event) && this.#stack.layers.at(-1) === of.current;
			}),
			on(shell, 'click', (event) => {
				if (downOutside && isOutside(event) && this.#options.outside === 'close') of.dismiss();
				downOutside = false;
			}),
			// Tab can reach something that is still off the screen, and the browser cannot scroll there.
			on(shell, 'focusin', ({ target }) => {
				if (target instanceof HTMLElement && target.matches(':focus-visible')) {
					this.#reveal(target, shell);
				}
			})
		];
		return () => {
			stopDragging();
			for (const remove of off) remove();
			this.#dragged = undefined;
		};
	};

	/** Goes to the first snap point that shows this element, if the present one does not. */
	#reveal(element: HTMLElement, shell: HTMLElement) {
		const { side, snapPoints, snap } = this.#options;
		const { axis, outward } = sides[side];
		const inner = element.getBoundingClientRect();
		const outer = shell.getBoundingClientRect();
		const [start, end] = axis === 'y' ? (['top', 'bottom'] as const) : (['left', 'right'] as const);
		const needed = outward > 0 ? inner[end] - outer[start] : outer[end] - inner[start];
		const { size, screen } = measure(shell, side);
		const shows = (point: Snap) =>
			size - restingPx(point, size, screen) >= Math.min(needed, size) - 1;
		if (!shows(snap)) this.#options.snap = snapPoints.find(shows) ?? snapPoints.at(-1) ?? snap;
	}
}
