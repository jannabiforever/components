import type {
	CarouselMove,
	CarouselRules,
	AutoplayStop
} from '@jannabiforever/headless-ui/carousel';
import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';
import type { IconButtonProps } from '../button/index.js';

/** The rules of the headless carousel. Here each has a default. */
type Rules = {
	/** @default 'horizontal' */
	orientation?: CarouselRules['axis'] | undefined;
	/** @default 'start' */
	align?: CarouselRules['align'] | undefined;
	/** `'wrap'` scrolls back to the other end. @default 'stop' */
	ends?: CarouselRules['ends'] | undefined;
	/** How far a fast swipe goes. @default 'one' */
	fling?: CarouselRules['fling'] | undefined;
	/** Swiping on past the end. `'browser'` may scroll the page or go back. @default 'contain' */
	pastEnd?: CarouselRules['pastEnd'] | undefined;
	/** Dragging with a mouse. @default 'drag' */
	mouse?: CarouselRules['mouse'] | undefined;
};

export type CarouselProps = Omit<
	HTMLAttributes<HTMLDivElement>,
	'aria-label' | 'aria-labelledby' | 'role' | 'children'
> &
	Rules & {
		/** What the slides are, for screen readers. */
		label: string;
		/** The stop it is at. The last slides can share a stop when several are in view. */
		index?: number | undefined;
		/** Slides in view at once. For a responsive size, set `flex-basis` on the items instead. */
		perView?: number | undefined;
		/** Space between slides, in steps of `--ui-space`. */
		spacing?: number | undefined;
		/**
		 * Milliseconds at each stop. Without it nothing moves by itself. Add a `CarouselPlayButton`
		 * too, because people must be able to stop what moves.
		 */
		autoplay?: number | undefined;
		/** Whether autoplay is on. It turns off when a person moves the carousel. */
		playing?: boolean | undefined;
		/** Runs when `playing` changes from inside, with the reason. */
		onplayingchange?: ((playing: boolean, why: AutoplayStop) => void) | undefined;
		children: Snippet;
	};

export type CarouselContentProps = Omit<
	HTMLAttributes<HTMLDivElement>,
	'role' | 'tabindex' | 'children'
> & { children: Snippet };

/** Give it an `aria-label`, such as "1 of 5", if its content does not name it. */
export type CarouselItemProps = Omit<HTMLAttributes<HTMLDivElement>, 'role'>;

/** `label` says what it does. The icon is an arrow unless you pass your own. */
export type CarouselMoveButtonProps = Omit<
	IconButtonProps,
	'children' | 'disabled' | 'aria-disabled'
> & { children?: Snippet | undefined };

export type CarouselPlayButtonProps = Omit<IconButtonProps, 'label' | 'children'> & {
	playLabel: string;
	pauseLabel: string;
};

export type CarouselPosition = {
	/** Counted from 1. */
	readonly current: number;
	readonly count: number;
};

/** Announced when it changes, except while the carousel plays. */
export type CarouselStatusProps = Omit<
	HTMLAttributes<HTMLDivElement>,
	'role' | 'aria-live' | 'children'
> & { children: Snippet<[CarouselPosition]> };

export type { AutoplayStop, CarouselMove };
