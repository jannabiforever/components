import { place, type Align, type Rect, type Side } from './place.js';

/** An element, or anything with a rectangle in viewport pixels, such as the point of a click. */
export type Anchor = { getBoundingClientRect(): Rect };

export interface AnchoredOptions {
	/** With no anchor, the element is left alone. */
	readonly anchor: Anchor | null | undefined;
	/** Tried first. The opposite side is used if it does not fit and there is more room there. */
	readonly side?: Side | undefined;
	readonly align?: Align | undefined;
	/** Pixels between the anchor and the element. */
	readonly gap?: number | undefined;
	/** Pixels kept free at the edges of the viewport. */
	readonly margin?: number | undefined;
}

/**
 * Keeps an element next to its anchor, wherever that moves:
 * `<div popover="manual" {@attach anchored(() => ({ anchor: button, side: 'bottom' }))}>`.
 *
 * The element must be in the top layer, as an open popover is. Elsewhere, a parent with a transform
 * would move it. By default it goes below the anchor, centred.
 *
 * For your CSS it sets `data-side` (the side really used), `data-align`, and in pixels
 * `--_anchor-width`, `--_available-width` and `--_available-height`.
 */
export function anchored(options: () => AnchoredOptions) {
	return (node: HTMLElement) => {
		let frame = 0;
		let last = '';
		const update = () => {
			// Every frame, because nothing reports that an element moved. It writes only on a change.
			frame = requestAnimationFrame(update);
			const { anchor, side = 'bottom', align = 'center', gap = 0, margin = 8 } = options();
			// It has no size while it is closed.
			if (!anchor || node.offsetWidth === 0) return;
			const rect = anchor.getBoundingClientRect();
			const { clientWidth, clientHeight } = document.documentElement;
			const placed = place({
				anchor: rect,
				// Unlike the bounding rectangle, this does not change while an animation scales it.
				floating: { width: node.offsetWidth, height: node.offsetHeight },
				viewport: { width: clientWidth, height: clientHeight },
				side,
				align,
				gap,
				margin,
				rtl: getComputedStyle(node).direction === 'rtl'
			});
			const next = JSON.stringify([placed, align, rect.width]);
			// The app replacing the `style` attribute clears the position.
			if (next === last && node.style.position === 'fixed') return;
			last = next;
			Object.assign(node.dataset, { side: placed.side, align });
			Object.assign(node.style, {
				position: 'fixed',
				inset: 'auto',
				margin: '0',
				left: `${placed.x}px`,
				top: `${placed.y}px`
			});
			node.style.setProperty('--_anchor-width', `${rect.width}px`);
			node.style.setProperty('--_available-width', `${placed.available.width}px`);
			node.style.setProperty('--_available-height', `${placed.available.height}px`);
		};
		update();
		return () => cancelAnimationFrame(frame);
	};
}
