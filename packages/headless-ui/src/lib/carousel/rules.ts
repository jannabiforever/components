/**
 * The rules of a carousel. Nothing here touches the DOM. `rules/carousel.md` is written by running
 * these.
 */
import { moveTarget, type RovingAxis, type RovingMove } from '../roving/rules.js';

/** Every choice that decides how a carousel moves. None has a default here. */
export type CarouselRules = {
	readonly axis: Exclude<RovingAxis, 'both'>;
	/** The part of a slide that lines up with the same part of the viewport. */
	readonly align: 'start' | 'center' | 'end';
	/** Going past the last or first stop scrolls to the other end, or does nothing. */
	readonly ends: 'wrap' | 'stop';
	/** A fast swipe or drag goes one stop at most, or as far as its speed takes it. */
	readonly fling: 'one' | 'many';
	/**
	 * Swiping on past the end does nothing, or does what the browser does: scroll the page, or on
	 * some devices go back in history.
	 */
	readonly pastEnd: 'contain' | 'browser';
	/**
	 * Browsers scroll by touch and trackpad, but not by dragging with a mouse. With `drag` a mouse
	 * can too, and then it cannot select text in a slide.
	 */
	readonly mouse: 'drag' | 'select-text';
};

/** Where a slide is along the axis, from the start of the content. */
export type SlideBox = { readonly start: number; readonly size: number };

export type CarouselLayout = {
	/** Scroll positions the carousel can rest at. */
	readonly stops: readonly number[];
	/** For each slide, the index of its stop. */
	readonly stopOfSlide: readonly number[];
};

/**
 * Finds the stops. The carousel never scrolls past its content, so the last few slides can share a
 * stop, and there can be fewer stops than slides.
 */
export function layOut(
	align: CarouselRules['align'],
	viewport: number,
	content: number,
	slides: readonly SlideBox[]
): CarouselLayout {
	const share = { start: 0, center: 0.5, end: 1 }[align];
	const furthest = Math.max(content - viewport, 0);
	const stops: number[] = [];
	const stopOfSlide = slides.map(({ start, size }) => {
		const wanted = start - (viewport - size) * share;
		const position = Math.min(Math.max(wanted, 0), furthest);
		const last = stops.at(-1);
		// Browsers round scroll positions, so two stops within a pixel are the same one.
		if (last === undefined || position - last > 1) stops.push(position);
		return stops.length - 1;
	});
	return { stops, stopOfSlide };
}

export function nearestStop(stops: readonly number[], position: number): number {
	let nearest = 0;
	stops.forEach((stop, index) => {
		if (Math.abs(stop - position) < Math.abs((stops[nearest] ?? 0) - position)) nearest = index;
	});
	return nearest;
}

/** The stop a move goes to, or `undefined` if it goes nowhere. */
export function stopForMove(
	ends: CarouselRules['ends'],
	count: number,
	index: number,
	move: RovingMove
): number | undefined {
	const stops = Array.from({ length: count }, (_, at) => ({ at, disabled: false }));
	const target = moveTarget({ ends, disabledItems: 'reach' }, stops, stops[index], move)?.at;
	return target === index ? undefined : target;
}

/** Pixels per millisecond from which letting go counts as a flick. */
const flick = 0.3;
/** How far ahead, in milliseconds, a flick is carried. */
const carry = 200;

/** The stop to go to when a mouse drag that began at stop `from` ends. */
export function stopForRelease(
	fling: CarouselRules['fling'],
	stops: readonly number[],
	from: number,
	position: number,
	velocity: number
): number {
	const flicked = Math.abs(velocity) >= flick;
	const near = nearestStop(stops, flicked ? position + velocity * carry : position);
	// A flick always moves, however short it was.
	const target = flicked && near === from ? from + Math.sign(velocity) : near;
	const reach = fling === 'one' ? 1 : stops.length;
	return Math.max(0, Math.min(stops.length - 1, Math.max(from - reach, Math.min(from + reach, target))));
}

/**
 * - `resting`: at a stop.
 * - `following`: a person or the browser is scrolling. The index is the nearest stop.
 * - `going`: on the way to a stop that was asked for. The index is already that stop, so stops
 *   passed on the way are not reported.
 */
export type CarouselState = {
	readonly name: 'resting' | 'following' | 'going';
	readonly index: number;
};

export type CarouselSignal =
	/** A button, a key, the timer, a released drag or the app asked for a stop. */
	| { readonly type: 'go'; readonly index: number }
	/** A wheel, a finger or a mouse drag took over. */
	| { readonly type: 'grab' }
	| { readonly type: 'scroll'; readonly nearest: number }
	/** Scrolling ended. */
	| { readonly type: 'settle'; readonly nearest: number };

/** The next state. Returns `state` itself when the signal changes nothing. */
export function nextCarousel(state: CarouselState, signal: CarouselSignal): CarouselState {
	switch (signal.type) {
		case 'go':
			return { name: 'going', index: signal.index };
		case 'grab':
			return state.name === 'following' ? state : { name: 'following', index: state.index };
		case 'scroll':
			return state.name === 'going' ? state : { name: 'following', index: signal.nearest };
		case 'settle':
			return state.name === 'resting' ? state : { name: 'resting', index: signal.nearest };
	}
}

/** What makes autoplay wait. It goes on by itself afterwards, with a full delay. */
export type AutoplayHold = 'moving' | 'hover' | 'focus' | 'hidden';

/** What turns autoplay off, until it is turned on again. */
export type AutoplayStop = 'toggled' | 'person-moved' | 'reached-end' | 'reduced-motion';
