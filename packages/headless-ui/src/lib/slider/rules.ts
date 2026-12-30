// What moves a slider. Plain functions, so rules/slider.md can be written by running them.
import type { Direction } from '../direction/rules.js';

export type SliderOrientation = 'horizontal' | 'vertical';

export interface SliderScale {
	readonly min: number;
	readonly max: number;
	readonly step: number;
}

type Move = 'more' | 'less' | 'min' | 'max';

const anyDirection = { ArrowUp: 'more', ArrowDown: 'less', Home: 'min', End: 'max' } as const;
const keys: Record<Direction, Readonly<Record<string, Move>>> = {
	ltr: { ...anyDirection, ArrowRight: 'more', ArrowLeft: 'less' },
	rtl: { ...anyDirection, ArrowRight: 'less', ArrowLeft: 'more' }
};

/** `undefined` leaves the key to the browser. Page Up and Page Down agree everywhere. */
export const moveForKey = (key: string, direction: Direction) => keys[direction][key];

/** Where both thumbs end up when one is moved past the other. */
const collisions = {
	stop: (_moved: number, other: number) => other,
	push: (moved: number, _other: number) => moved
};
export type SliderCollision = keyof typeof collisions;

export type SliderRange = [lower: number, upper: number];
/** 0 is the lower thumb. */
export type RangeThumb = 0 | 1;

export function moveThumb(
	collision: SliderCollision,
	thumb: RangeThumb,
	to: number,
	other: number
): SliderRange {
	const range: SliderRange = thumb === 0 ? [to, other] : [other, to];
	if (range[0] <= range[1]) return range;
	const meet = collisions[collision](to, other);
	return [meet, meet];
}

/**
 * The thumb a press at `to` takes hold of. For two thumbs in one place it is the one that can go
 * that way, and `undefined` until the pointer is far enough to tell.
 */
export function thumbAt([lower, upper]: SliderRange, to: number, step: number): RangeThumb | undefined {
	if (lower === upper) {
		if (Math.abs(to - lower) < step / 2) return undefined;
		return to < lower ? 0 : 1;
	}
	return to - lower < upper - to ? 0 : 1;
}

/** How far along the track the browser puts a value, from 0 to 1. */
export function fractionOf({ min, max, step }: SliderScale, value: number): number {
	if (max <= min) return 0;
	// 0.3 / 0.1 is just under 3.
	const last = Math.floor((max - min) / step + 1e-9);
	const steps = Math.min(Math.max(Math.round((value - min) / step), 0), last);
	return (steps * step) / (max - min);
}
