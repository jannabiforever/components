import { getContext, setContext } from 'svelte';
import { defaultDirection, type Direction } from './rules.js';

export type CurrentDirection = { readonly current: Direction };

const key = Symbol('direction');

export function provideDirection(direction: CurrentDirection) {
	setContext(key, direction);
}

/**
 * The direction set by the nearest `DirectionProvider`, or `defaultDirection` without one. Call it
 * while a component initialises, and read `current` where it is used so that changes arrive.
 *
 * It works on the server, but knows nothing of a `dir` attribute you wrote yourself. In an event
 * handler, use `directionOf(element)`, which does.
 */
export function useDirection(): CurrentDirection {
	return getContext<CurrentDirection | undefined>(key) ?? { current: defaultDirection };
}

/** The direction the browser applies to an element, whichever `dir` or CSS it came from. */
export function directionOf(element: Element): Direction {
	return getComputedStyle(element).direction === 'rtl' ? 'rtl' : 'ltr';
}
