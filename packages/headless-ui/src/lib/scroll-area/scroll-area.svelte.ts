import { createAttachmentKey, type Attachment } from 'svelte/attachments';
import { on } from 'svelte/events';
import { SvelteSet } from 'svelte/reactivity';
import { holdPoint, progressAt, thumbAt, type Grab, type Thumb } from './geometry.js';
import {
	barRules,
	scrollingEndsAfter,
	showsBar,
	type BarReason,
	type ScrollAreaBars
} from './rules.js';

export type ScrollAreaOrientation = 'vertical' | 'horizontal' | 'both';
export type ScrollAxis = 'vertical' | 'horizontal';

export type ScrollAreaOptions = {
	/** The directions that scroll. Set `overflow` on the viewport to match. */
	readonly orientation: ScrollAreaOrientation;
	readonly bars: ScrollAreaBars;
};

type Attach = { readonly [attach: symbol]: Attachment<HTMLElement> };

export type ScrollAreaBar = {
	readonly axis: ScrollAxis;
	/** For the track. It must be positioned, and a child of the root, beside the viewport. */
	readonly props: Attach & {
		readonly 'aria-hidden': true;
		readonly 'data-axis': ScrollAxis;
		readonly 'data-shown': boolean;
		readonly 'data-dragging': boolean;
		/** Both bars have a place, so each must leave the corner free. */
		readonly 'data-corner': boolean;
	};
	/** For the thumb, the only child of the track. Position it absolutely. */
	readonly thumbProps: Attach & { readonly hidden: boolean; readonly style: string };
};

export type ScrollArea = {
	/** For the element around the viewport and the bars. */
	readonly rootProps: Attach;
	/** For the element that scrolls. Give it a name with `aria-label` or `aria-labelledby`. */
	readonly viewportProps: Attach & { readonly role: 'region'; readonly tabindex: 0 | -1 };
	/** For the only child of the viewport, which must grow with the content. */
	readonly contentProps: Attach;
	readonly bars: readonly ScrollAreaBar[];
};

const axesOf = {
	vertical: ['vertical'],
	horizontal: ['horizontal'],
	both: ['vertical', 'horizontal']
} as const satisfies Record<ScrollAreaOrientation, readonly ScrollAxis[]>;

/**
 * Draws the bars of an element that the browser scrolls. Wheel, touch, keys, find in page and
 * `scrollIntoView` all stay native. Hide the native bars in CSS.
 *
 * ```svelte
 * <div {...area.rootProps}>
 * 	<div {...area.viewportProps} aria-label="Tags">
 * 		<div {...area.contentProps}>...</div>
 * 	</div>
 * 	{#each area.bars as bar (bar.axis)}
 * 		<div {...bar.props}><div {...bar.thumbProps}></div></div>
 * 	{/each}
 * </div>
 * ```
 */
export function createScrollArea(options: () => ScrollAreaOptions): ScrollArea {
	let viewport: HTMLElement | undefined;
	const thumbElements: Partial<Record<ScrollAxis, HTMLElement>> = {};

	/** `undefined` until the first measurement. */
	let thumbs: Record<ScrollAxis, Thumb | undefined> | undefined = $state.raw();
	let dragged: ScrollAxis | undefined = $state();
	const reasons = new SvelteSet<BarReason>();

	const axes: readonly ScrollAxis[] = $derived(axesOf[options().orientation]);
	const scrolls = $derived(axes.some((axis) => thumbs?.[axis]));
	const corner = $derived(
		axes.length === 2 && axes.every((axis) => thumbs?.[axis] || barRules[options().bars].fits)
	);

	function measure() {
		if (!viewport) return;
		thumbs = {
			vertical: thumbAt({
				viewport: viewport.clientHeight,
				content: viewport.scrollHeight,
				scroll: viewport.scrollTop
			}),
			horizontal: thumbAt({
				viewport: viewport.clientWidth,
				content: viewport.scrollWidth,
				// From right to left, scrollLeft goes from 0 down.
				scroll: isRtl(viewport) ? -viewport.scrollLeft : viewport.scrollLeft
			})
		};
	}

	const attachRoot: Attachment<HTMLElement> = (root) => {
		const stop = [
			on(root, 'pointerenter', () => reasons.add('pointer-inside')),
			on(root, 'pointerleave', () => reasons.delete('pointer-inside'))
		];
		return () => stop.forEach((off) => off());
	};

	const attachViewport: Attachment<HTMLElement> = (node) => {
		viewport = node;
		let timer: ReturnType<typeof setTimeout> | undefined;
		const stop = on(node, 'scroll', () => {
			measure();
			reasons.add('scrolling');
			clearTimeout(timer);
			timer = setTimeout(() => reasons.delete('scrolling'), scrollingEndsAfter);
		});
		const unobserve = observe(node);
		return () => {
			stop();
			unobserve();
			clearTimeout(timer);
			reasons.delete('scrolling');
			viewport = undefined;
		};
	};

	/** The browser also reports once at the start, before the first paint. */
	function observe(node: HTMLElement) {
		const observer = new ResizeObserver(measure);
		observer.observe(node);
		return () => observer.disconnect();
	}

	function attachBar(axis: ScrollAxis): Attachment<HTMLElement> {
		return (track) => {
			let hold = 0;

			function drag(grab: Grab | undefined) {
				if (!viewport || !grab) return;
				const progress = progressAt(grab, hold);
				// Instant, because a page's own `scroll-behavior: smooth` would lag behind the pointer.
				if (axis === 'vertical') {
					const top = progress * (viewport.scrollHeight - viewport.clientHeight);
					viewport.scrollTo({ top, behavior: 'instant' });
				} else {
					const start = progress * (viewport.scrollWidth - viewport.clientWidth);
					viewport.scrollTo({ left: isRtl(viewport) ? -start : start, behavior: 'instant' });
				}
			}

			function release() {
				dragged = undefined;
				reasons.delete('dragging');
			}

			const stop = [
				on(track, 'pointerenter', () => reasons.add('pointer-on-bar')),
				on(track, 'pointerleave', () => reasons.delete('pointer-on-bar')),
				on(track, 'pointerdown', (event) => {
					if (event.button !== 0 || dragged) return;
					const grab = grabOn(axis, track, thumbElements[axis], event);
					if (!grab) return;
					track.setPointerCapture(event.pointerId);
					dragged = axis;
					reasons.add('dragging');
					hold = holdPoint(grab);
					drag(grab);
				}),
				on(track, 'pointermove', (event) => {
					if (!track.hasPointerCapture(event.pointerId)) return;
					drag(grabOn(axis, track, thumbElements[axis], event));
				}),
				// Also follows pointerup and pointercancel.
				on(track, 'lostpointercapture', release),
				// Like a native bar, it takes no focus and selects no text.
				on(track, 'mousedown', (event) => event.preventDefault()),
				// The track is beside the viewport, so the browser would scroll the page instead.
				on(
					track,
					'wheel',
					(event) => {
						if (viewport && !event.ctrlKey && wheel(viewport, event)) event.preventDefault();
					},
					{ passive: false }
				)
			];
			return () => {
				stop.forEach((off) => off());
				reasons.delete('pointer-on-bar');
				if (dragged === axis) release();
			};
		};
	}

	function attachThumb(axis: ScrollAxis): Attachment<HTMLElement> {
		return (node) => {
			thumbElements[axis] = node;
			return () => delete thumbElements[axis];
		};
	}

	const key = createAttachmentKey();
	const rootProps = { [key]: attachRoot };
	const contentProps = { [key]: observe };
	const viewportProps = $derived({
		role: 'region',
		// Safari does not make a scroller focusable by itself. When nothing scrolls it is no tab stop,
		// but it keeps a focus it already has. The server cannot measure, so it assumes scrolling.
		tabindex: !thumbs || scrolls ? 0 : -1,
		[key]: attachViewport
	} as const);

	const attachments = {
		vertical: { track: attachBar('vertical'), thumb: attachThumb('vertical') },
		horizontal: { track: attachBar('horizontal'), thumb: attachThumb('horizontal') }
	};
	const bars = $derived(
		axes.map((axis): ScrollAreaBar => {
			const thumb = thumbs?.[axis];
			return {
				axis,
				props: {
					'aria-hidden': true,
					'data-axis': axis,
					'data-shown': showsBar(options().bars, thumb !== undefined, reasons),
					'data-dragging': dragged === axis,
					'data-corner': corner,
					[key]: attachments[axis].track
				},
				thumbProps: {
					hidden: !thumb,
					style: thumb ? thumbStyle(axis, thumb) : '',
					[key]: attachments[axis].thumb
				}
			};
		})
	);

	return {
		rootProps,
		contentProps,
		get viewportProps() {
			return viewportProps;
		},
		get bars() {
			return bars;
		}
	};
}

function isRtl(element: HTMLElement) {
	return getComputedStyle(element).direction === 'rtl';
}

/** At least 24px, the smallest target WCAG 2.2 allows, unless the track is shorter. */
function thumbStyle(axis: ScrollAxis, { length, progress }: Thumb) {
	const size = `min(100%, max(24px, ${length * 100}%))`;
	const start = `calc(${progress} * (100% - ${size}))`;
	return axis === 'vertical'
		? `height: ${size}; top: ${start}`
		: `width: ${size}; inset-inline-start: ${start}`;
}

/** The pointer and the thumb, counted from the start of the track. */
function grabOn(
	axis: ScrollAxis,
	track: HTMLElement,
	thumb: HTMLElement | undefined,
	{ clientX, clientY }: PointerEvent
): Grab | undefined {
	if (!thumb || thumb.hidden) return undefined;
	const outer = track.getBoundingClientRect();
	const inner = thumb.getBoundingClientRect();
	if (axis === 'vertical') {
		return {
			pointer: clientY - outer.top,
			track: outer.height,
			thumb: { start: inner.top - outer.top, length: inner.height }
		};
	}
	const rtl = isRtl(track);
	return {
		pointer: rtl ? outer.right - clientX : clientX - outer.left,
		track: outer.width,
		thumb: {
			start: rtl ? outer.right - inner.right : inner.left - outer.left,
			length: inner.width
		}
	};
}

/** Scrolls by a wheel event. Returns whether it moved, so that the page can take over at an end. */
function wheel(viewport: HTMLElement, { deltaX, deltaY, deltaMode }: WheelEvent) {
	const { scrollLeft, scrollTop } = viewport;
	// Firefox can count in lines, or in pages.
	const unit =
		deltaMode === WheelEvent.DOM_DELTA_LINE
			? 16
			: deltaMode === WheelEvent.DOM_DELTA_PAGE
				? viewport.clientHeight
				: 1;
	viewport.scrollBy({ left: deltaX * unit, top: deltaY * unit, behavior: 'instant' });
	return viewport.scrollLeft !== scrollLeft || viewport.scrollTop !== scrollTop;
}
