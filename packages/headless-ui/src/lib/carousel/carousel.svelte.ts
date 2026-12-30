import { untrack } from 'svelte';
import type { Attachment } from 'svelte/attachments';
import { on } from 'svelte/events';
import { moveForKey, type RovingMove } from '../roving/rules.js';
import {
	layOut,
	nearestStop,
	nextCarousel,
	stopForMove,
	stopForRelease,
	type AutoplayHold,
	type AutoplayStop,
	type CarouselLayout,
	type CarouselRules,
	type CarouselSignal,
	type CarouselState
} from './rules.js';

export type CarouselAutoplay = {
	/** Milliseconds at each stop. */
	readonly delay: number;
	readonly playing: boolean;
	/** `why` is what turned it off, or `'toggled'` when it was turned on. */
	readonly onplayingchange: (playing: boolean, why: AutoplayStop) => void;
};

export type CarouselOptions = CarouselRules & {
	/** The stop to be at. Changing it scrolls there. */
	readonly index: number;
	/** Store the new index, and give it back as `index`. */
	readonly onindexchange: (index: number) => void;
	readonly autoplay: CarouselAutoplay | undefined;
};

export type Carousel = {
	/** The stop it is at, or on the way to. */
	readonly index: number;
	/** How many stops there are. 0 until it is measured in the browser. */
	readonly count: number;
	readonly state: CarouselState['name'];
	readonly dragging: boolean;
	readonly playing: boolean;
	/** Why autoplay is waiting now. */
	readonly holds: readonly AutoplayHold[];
	/** Whether a move would go anywhere. */
	readonly can: (move: RovingMove) => boolean;
	/** Moves because a person asked, which turns autoplay off. */
	readonly move: (move: RovingMove) => void;
	readonly togglePlaying: () => void;
	/** Put this on whatever should answer arrow keys, Home and End when it has focus itself. */
	readonly onkeydown: (event: KeyboardEvent & { currentTarget: HTMLElement }) => void;
	/** For the element around everything. Autoplay waits while keyboard focus is in it. */
	readonly root: Attachment<HTMLElement>;
	/** For the element that scrolls. It also needs `viewportStyle`. */
	readonly viewport: Attachment<HTMLElement>;
	readonly viewportStyle: string;
	/** For each slide. It also needs `slideStyle`. */
	readonly slide: Attachment<HTMLElement>;
	readonly slideStyle: string;
	/** For the button that calls `togglePlaying`, so that focus on it does not hold autoplay. */
	readonly toggle: Attachment<HTMLElement>;
};

/** A drag shorter than this, in pixels, is a click. */
const dragThreshold = 5;
/** Milliseconds without a scroll event that count as the end, where `scrollend` does not come. */
const quiet = { following: 150, going: 500 };

/**
 * A row or column of slides in an element that really scrolls. Touch, trackpad and the snapping
 * are the browser's, and so is scrolling to a slide when something in it gets focus.
 */
export function createCarousel(options: () => CarouselOptions): Carousel {
	let current = $state.raw<CarouselState>({
		name: 'resting',
		index: untrack(() => options().index)
	});
	let layout = $state.raw<CarouselLayout>();
	let dragging = $state(false);
	/** Snapping is off from the start of a drag until it settles, or it would jump to a stop. */
	let loose = $state(false);
	let hovered = $state(false);
	let focused = $state(false);
	let hidden = $state(false);

	let view: HTMLElement | undefined;
	let toggleButton: HTMLElement | undefined;
	const slides = new Set<HTMLElement>();
	/** The slide at the current stop, so that adding slides before it does not move away from it. */
	let anchor: HTMLElement | undefined;
	let ordered: readonly HTMLElement[] = [];
	/** What `layout` was measured from. */
	let measured = { viewport: 0, content: 0 };
	let slidesChanged = false;
	let quietTimer: ReturnType<typeof setTimeout> | undefined;
	let quietFrame: number | undefined;

	const count = $derived(layout?.stops.length ?? 0);
	const axis = $derived(options().axis);
	const align = $derived(options().align);
	const playing = $derived(options().autoplay?.playing ?? false);
	const holds = $derived(
		(
			[
				['moving', current.name !== 'resting'],
				['hover', hovered],
				['focus', focused],
				['hidden', hidden]
			] as const satisfies readonly (readonly [AutoplayHold, boolean])[]
		).flatMap(([hold, on]) => (on ? [hold] : []))
	);

	const vertical = () => axis === 'vertical';
	const direction = (element: Element) =>
		getComputedStyle(element).direction === 'rtl' ? 'rtl' : 'ltr';
	/** From the start of the content, also in right-to-left pages, where `scrollLeft` is negative. */
	const position = (element: HTMLElement) =>
		vertical() ? element.scrollTop : Math.abs(element.scrollLeft);

	function scrollTo(element: HTMLElement, to: number, behavior: ScrollBehavior) {
		if (vertical()) element.scrollTo({ top: to, behavior });
		else element.scrollTo({ left: direction(element) === 'rtl' ? -to : to, behavior });
	}

	function stopPlaying(why: AutoplayStop) {
		const { autoplay } = options();
		if (autoplay?.playing) autoplay.onplayingchange(false, why);
	}

	function stopWaiting() {
		clearTimeout(quietTimer);
		if (quietFrame !== undefined) cancelAnimationFrame(quietFrame);
	}

	function send(signal: CarouselSignal) {
		current = nextCarousel(current, signal);
		stopWaiting();
		if (current.name === 'resting') loose = false;
		else {
			quietTimer = setTimeout(() => {
				// After a long block of the page the timer can come before scroll events that are due.
				// They come before the next frame, and start the wait again.
				quietFrame = requestAnimationFrame(settle);
			}, quiet[current.name]);
		}
		if (layout) anchor = ordered[layout.stopOfSlide.indexOf(current.index)];
		if (options().index !== current.index) options().onindexchange(current.index);
	}

	const sizes = (element: HTMLElement) =>
		vertical()
			? { viewport: element.clientHeight, content: element.scrollHeight }
			: { viewport: element.clientWidth, content: element.scrollWidth };

	/**
	 * Browsers move the scroll position themselves when slides are added or resized, and report it
	 * before the `ResizeObserver`. With the old stops that would look like a person scrolling.
	 */
	function measureIfChanged(element: HTMLElement) {
		const now = sizes(element);
		if (
			slidesChanged ||
			now.viewport !== measured.viewport ||
			now.content !== measured.content
		)
			measure();
	}

	function settle() {
		if (!view || !layout || dragging) return;
		send({ type: 'settle', nearest: nearestStop(layout.stops, position(view)) });
	}

	function onscrollend() {
		if (!view || !layout) return;
		// This can also be the end of an earlier scroll that `go` replaced.
		const target = layout.stops[current.index] ?? 0;
		if (current.name === 'going' && Math.abs(position(view) - target) > 1) return;
		settle();
	}

	function go(index: number) {
		if (!view || !layout) return;
		const to = layout.stops[index];
		if (to === undefined) return;
		send({ type: 'go', index });
		const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (smooth && Math.abs(position(view) - to) > 1) return scrollTo(view, to, 'smooth');
		scrollTo(view, to, 'instant');
		settle();
	}

	function measure() {
		if (!view) return;
		const outer = view.getBoundingClientRect();
		const isVertical = vertical();
		const rtl = direction(view) === 'rtl';
		measured = sizes(view);
		slidesChanged = false;
		// A parent may be scaled, such as a dialog that is opening. Scroll positions are not.
		const scale =
			(isVertical ? outer.height / view.offsetHeight : outer.width / view.offsetWidth) || 1;
		const scrolled = position(view);

		ordered = [...slides].sort((a, b) =>
			a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1
		);
		const borderStart = isVertical
			? view.clientTop
			: rtl
				? view.offsetWidth - view.clientWidth - view.clientLeft
				: view.clientLeft;
		const boxes = ordered.map((slide) => {
			const box = slide.getBoundingClientRect();
			const offset = isVertical
				? box.top - outer.top
				: rtl
					? outer.right - box.right
					: box.left - outer.left;
			return {
				start: offset / scale - borderStart + scrolled,
				size: (isVertical ? box.height : box.width) / scale
			};
		});
		// Not shown now, such as in a closed dialog. It is measured again when it is.
		if (measured.viewport === 0 || boxes.length === 0) {
			layout = undefined;
			return;
		}
		layout = layOut(align, measured.viewport, measured.content, boxes);
		// A scroll by hand settles on the new stops by itself.
		if (dragging || current.name === 'following') return;

		const anchored = anchor ? layout.stopOfSlide[ordered.indexOf(anchor)] : undefined;
		const index = Math.min(Math.max(anchored ?? current.index, 0), layout.stops.length - 1);
		scrollTo(view, layout.stops[index] ?? 0, 'instant');
		send({ type: 'go', index });
		settle();
	}

	function startDrag(element: HTMLElement, down: PointerEvent) {
		const along = (event: PointerEvent) =>
			vertical()
				? -event.clientY
				: direction(element) === 'rtl'
					? event.clientX
					: -event.clientX;
		const from = current.index;
		const startPointer = along(down);
		const startScroll = position(element);
		let last = { at: startPointer, time: down.timeStamp };
		let velocity = 0;
		const listeners = new AbortController();
		const { signal } = listeners;
		const win = element.ownerDocument.defaultView ?? window;

		on(
			win,
			'pointermove',
			(event) => {
				if (event.pointerId !== down.pointerId) return;
				const at = along(event);
				if (!dragging) {
					if (Math.abs(at - startPointer) < dragThreshold) return;
					dragging = true;
					loose = true;
					// Now, because the style would only change after the first scroll below.
					element.style.scrollSnapType = 'none';
					element.setPointerCapture(down.pointerId);
					send({ type: 'grab' });
				}
				const elapsed = event.timeStamp - last.time;
				if (elapsed > 0) velocity = (at - last.at) / elapsed;
				last = { at, time: event.timeStamp };
				scrollTo(element, Math.max(startScroll + at - startPointer, 0), 'instant');
			},
			{ signal }
		);
		// Links and images would start their own drag.
		on(element, 'dragstart', (event) => event.preventDefault(), { signal });
		// From the press on. Safari scrolls by itself while text is being selected.
		on(element, 'selectstart', (event) => event.preventDefault(), { signal });

		const end = (event: PointerEvent) => {
			if (event.pointerId !== down.pointerId) return;
			listeners.abort();
			if (!dragging) return;
			dragging = false;
			if (event.type === 'pointerup') {
				// The drag was not a click on whatever is under the pointer.
				const click = new AbortController();
				on(
					win,
					'click',
					(event) => {
						event.preventDefault();
						event.stopPropagation();
					},
					{ capture: true, signal: click.signal }
				);
				setTimeout(() => click.abort());
			}
			if (!layout) return;
			const speed = event.timeStamp - last.time > 100 ? 0 : velocity;
			go(stopForRelease(options().fling, layout.stops, from, position(element), speed));
		};
		on(win, 'pointerup', end, { signal });
		on(win, 'pointercancel', end, { signal });
		return () => {
			listeners.abort();
			dragging = false;
		};
	}

	const target = (move: RovingMove) => stopForMove(options().ends, count, current.index, move);

	function move(to: RovingMove) {
		const index = target(to);
		if (index === undefined) return;
		stopPlaying('person-moved');
		go(index);
	}

	return {
		get index() {
			return current.index;
		},
		get count() {
			return count;
		},
		get state() {
			return current.name;
		},
		get dragging() {
			return dragging;
		},
		get playing() {
			return playing;
		},
		get holds() {
			return holds;
		},
		can: (to) =>
			// Not measured yet, so guess that there are more slides.
			layout ? target(to) !== undefined : to === 'next' || to === 'last' || current.index > 0,
		move,
		togglePlaying() {
			const { autoplay } = options();
			autoplay?.onplayingchange(!autoplay.playing, 'toggled');
		},
		onkeydown(event) {
			// Keys pressed in a slide belong to what is in the slide.
			if (event.target !== event.currentTarget || event.defaultPrevented) return;
			if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
			const to = moveForKey(axis, direction(event.currentTarget), event.key);
			if (!to) return;
			event.preventDefault();
			move(to);
		},
		get viewportStyle() {
			const { pastEnd } = options();
			const [main, cross] = axis === 'vertical' ? ['y', 'x'] : ['x', 'y'];
			return [
				`overflow-${main}: auto`,
				`overflow-${cross}: hidden`,
				`scroll-snap-type: ${loose ? 'none' : `${main} mandatory`}`,
				`overscroll-behavior-${main}: ${pastEnd === 'contain' ? 'contain' : 'auto'}`,
				...(dragging ? ['user-select: none', '-webkit-user-select: none'] : []),
				''
			].join('; ');
		},
		get slideStyle() {
			const { fling } = options();
			return `scroll-snap-align: ${align}; scroll-snap-stop: ${fling === 'one' ? 'always' : 'normal'}; `;
		},
		root(element) {
			const update = () => {
				const active = element.ownerDocument.activeElement;
				focused =
					active !== null &&
					element.contains(active) &&
					!toggleButton?.contains(active) &&
					active.matches(':focus-visible');
			};
			const listeners = new AbortController();
			const { signal } = listeners;
			on(element, 'focusin', update, { signal });
			// During `focusout` the next element does not have focus yet.
			on(element, 'focusout', () => queueMicrotask(update), { signal });
			const page = element.ownerDocument;
			const see = () => (hidden = page.visibilityState === 'hidden');
			see();
			on(page, 'visibilitychange', see, { signal });
			untrack(() => {
				if (matchMedia('(prefers-reduced-motion: reduce)').matches) stopPlaying('reduced-motion');
			});

			$effect(() => {
				const { autoplay, ends } = options();
				if (!autoplay?.playing || holds.length > 0 || !layout) return;
				const next = stopForMove(ends, count, current.index, 'next');
				if (next === undefined) return untrack(() => stopPlaying('reached-end'));
				const timer = setTimeout(() => go(next), autoplay.delay);
				return () => clearTimeout(timer);
			});
			return () => listeners.abort();
		},
		viewport(element) {
			view = element;
			let stopDrag: (() => void) | undefined;
			const resizes = new ResizeObserver(measure);
			// Observing again measures again, after layout.
			const observe = () => {
				resizes.disconnect();
				resizes.observe(element);
				for (const slide of slides) resizes.observe(slide);
			};
			const children = new MutationObserver(() => {
				slidesChanged = true;
				observe();
			});
			children.observe(element, { childList: true });
			$effect(() => {
				void [axis, align];
				observe();
			});
			$effect(() => {
				const { index } = options();
				untrack(() => {
					if (index === current.index) return;
					// `measure` goes there.
					if (!layout) return void (current = { name: 'resting', index });
					go(Math.min(Math.max(Math.trunc(index) || 0, 0), layout.stops.length - 1));
				});
			});

			const listeners = new AbortController();
			const { signal } = listeners;
			on(
				element,
				'scroll',
				() => {
					measureIfChanged(element);
					if (!layout) return;
					const before = current.index;
					send({ type: 'scroll', nearest: nearestStop(layout.stops, position(element)) });
					if (current.index !== before) stopPlaying('person-moved');
				},
				{ signal }
			);
			element.addEventListener('scrollend', onscrollend, { signal });
			on(element, 'wheel', () => current.name === 'going' && send({ type: 'grab' }), {
				signal,
				passive: true
			});
			on(
				element,
				'pointerdown',
				(event) => {
					if (event.pointerType === 'touch') {
						if (current.name === 'going') send({ type: 'grab' });
						return;
					}
					if (event.pointerType !== 'mouse' || event.button !== 0 || dragging) return;
					if (options().mouse !== 'drag' || event.defaultPrevented) return;
					if (!(event.target instanceof Element) || ownsDrag(event.target)) return;
					// A carousel inside a slide drags itself.
					if (event.target.closest('[data-carousel-viewport]') !== element) return;
					stopDrag = startDrag(element, event);
				},
				{ signal }
			);
			on(element, 'pointerenter', (event) => (hovered = event.pointerType === 'mouse'), { signal });
			on(element, 'pointerleave', () => (hovered = false), { signal });

			return () => {
				listeners.abort();
				stopDrag?.();
				resizes.disconnect();
				children.disconnect();
				stopWaiting();
				view = undefined;
				layout = undefined;
			};
		},
		slide(element) {
			slides.add(element);
			return () => slides.delete(element);
		},
		toggle(element) {
			toggleButton = element;
			return () => (toggleButton = undefined);
		}
	};
}

/** Things that a mouse drag already does something to. */
function ownsDrag(target: Element) {
	return (
		target.closest('input, textarea, select, [draggable="true"], [role="slider"]') !== null ||
		(target instanceof HTMLElement && target.isContentEditable)
	);
}
