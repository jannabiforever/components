import { on } from 'svelte/events';
import { nextDrag, type DragSignal, type DragState } from './drag-machine.js';
import {
	ownerOf,
	restFor,
	restingPx,
	sides,
	slop,
	withResistance,
	type CloseOrStay,
	type Rest,
	type Side,
	type SnapPoint
} from './gesture.js';

export type DragOptions<Snap extends SnapPoint> = {
	readonly side: Side;
	readonly snapPoints: readonly [Snap, ...Snap[]];
	readonly swipe: CloseOrStay;
	/** Runs while a pointer has the drawer, with the pixels that are off the screen. */
	readonly onfollow: (hidden: number) => void;
	/** Runs once it is let go, with where to rest. `undefined` is where it was before. */
	readonly onsettle: (at: Snap | 'closed' | undefined) => void;
};

/** Mark the part of a drawer that a mouse can drag, and any part that nothing can. */
export const handleAttribute = 'data-drawer-handle';
export const noDragAttribute = 'data-drawer-no-drag';
const never = `[${noDragAttribute}], input[type="range"], textarea, select, [contenteditable]`;

/** Connects pointers on the drawer to the rules in `drag-machine.ts`. Returns how to disconnect. */
export function dragDrawer<Snap extends SnapPoint>(
	drawer: HTMLElement,
	options: () => DragOptions<Snap>
) {
	let state: DragState = { name: 'idle' };
	let target: Element = drawer;
	/** Where the pointer went down, and how much was hidden then. */
	let from = { outward: 0, across: 0, hidden: 0 };
	let hidden = 0;
	let recent: { at: number; hidden: number }[] = [];
	let justDragged = false;

	const position = (event: PointerEvent) => {
		const { axis, outward } = sides[options().side];
		return axis === 'y'
			? { outward: event.clientY * outward, across: event.clientX }
			: { outward: event.clientX * outward, across: event.clientY };
	};

	/** From most to least shown. */
	const rests = (): readonly [Rest<Snap>, ...Rest<Snap>[]] => {
		const { side, snapPoints, swipe } = options();
		const { size, screen } = measure(drawer, side);
		const toRest = (at: Snap) => ({ at, hidden: restingPx(at, size, screen) });
		const [first, ...others] = snapPoints;
		const all: [Rest<Snap>, ...Rest<Snap>[]] = [toRest(first), ...others.map(toRest)];
		if (swipe === 'close') all.push({ at: 'closed', hidden: size });
		return all.sort((a, b) => a.hidden - b.hidden);
	};

	/** Read from the screen, so that a drawer caught while still moving does not jump. */
	const hiddenNow = () => {
		const box = drawer.getBoundingClientRect();
		const { axis, outward } = sides[options().side];
		// `offsetTop` and `offsetLeft` leave out `translate` and `transform`.
		return outward * (axis === 'y' ? box.top - drawer.offsetTop : box.left - drawer.offsetLeft);
	};

	function send(signal: DragSignal, event?: PointerEvent) {
		const step = nextDrag(state, signal);
		if (!step) return;
		state = step.state;
		const { onsettle } = options();
		switch (step.effect) {
			case 'start':
				justDragged = true;
				recent = [];
				if (event) drawer.setPointerCapture(event.pointerId);
				break;
			case 'return':
				onsettle(undefined);
				break;
			case 'settle':
				onsettle(restFor(rests(), hidden, velocity(event)).at);
				break;
		}
		if (state.name === 'dragging' && event) follow(event);
	}

	function follow(event: PointerEvent) {
		const all = rests();
		const max = all.at(-1)?.hidden ?? 0;
		hidden = withResistance(
			from.hidden + position(event).outward - from.outward,
			all[0].hidden,
			max
		);
		recent = [...recent.filter(({ at }) => event.timeStamp - at < 100), { at: event.timeStamp, hidden }];
		options().onfollow(hidden);
	}

	/** Over the last 100 ms, so that stopping before letting go counts as stopping. */
	function velocity(event: PointerEvent | undefined) {
		const [first] = recent.filter(({ at }) => event && event.timeStamp - at < 100);
		if (!first || !event) return 0;
		return (hidden - first.hidden) / Math.max(1, event.timeStamp - first.at);
	}

	const isHeldBy = (event: PointerEvent) =>
		state.name !== 'idle' && state.pointerId === event.pointerId;

	const off = [
		on(drawer, 'pointerdown', (event) => {
			justDragged = false;
			if (state.name !== 'idle' || event.button !== 0) return;
			if (!(event.target instanceof Element) || !isInside(drawer, event)) return;
			// A mouse selects text and has a wheel to scroll with, so it needs the handle.
			if (event.pointerType === 'mouse' && !event.target.closest(`[${handleAttribute}]`)) return;
			if (event.target.closest(never)) return;
			target = event.target;
			from = { ...position(event), hidden: hiddenNow() };
			send({ type: 'hold', pointerId: event.pointerId });
		}),
		on(drawer, 'pointermove', (event) => {
			if (!isHeldBy(event)) return;
			if (state.name === 'dragging') return send({ type: 'move' }, event);
			const now = position(event);
			const outward = now.outward - from.outward;
			const across = now.across - from.across;
			const touch = event.pointerType === 'touch';
			if (Math.max(Math.abs(outward), Math.abs(across)) < (touch ? slop.touch : slop.mouse)) return;
			// Moving the ends of a selection by touch looks the same as dragging.
			const selecting = touch && getSelection()?.isCollapsed === false;
			const owner = ownerOf({
				outward,
				across,
				contentCanScroll: selecting || canScroll(target, drawer, options().side),
				atLargest: from.hidden <= rests()[0].hidden + 1
			});
			send({ type: owner === 'drawer' ? 'take' : 'yield' }, event);
		}),
		on(drawer, 'pointerup', (event) => {
			if (isHeldBy(event)) send({ type: 'release' }, event);
		}),
		on(drawer, 'pointercancel', (event) => {
			if (isHeldBy(event)) send({ type: 'cancel', cause: 'browser:pointercancel' });
		}),
		on(drawer, 'lostpointercapture', (event) => {
			if (event.target === drawer && isHeldBy(event))
				send({ type: 'cancel', cause: 'browser:lostpointercapture' });
		}),
		// Without this the browser takes the touch to scroll with, and cancels the pointer.
		on(
			drawer,
			'touchmove',
			(event) => {
				if (state.name === 'dragging' && event.cancelable) event.preventDefault();
			},
			{ passive: false }
		),
		// Letting go of a dragged handle is not a click on it. A click from the keyboard has no detail.
		on(
			drawer,
			'click',
			(event) => {
				if (!justDragged || event.detail === 0) return;
				justDragged = false;
				event.preventDefault();
				event.stopPropagation();
			},
			{ capture: true }
		)
	];
	return () => {
		for (const remove of off) remove();
		state = { name: 'idle' };
	};
}

/** The drawer and the screen, in pixels along the drawer's axis. */
export function measure(drawer: HTMLElement, side: Side) {
	return sides[side].axis === 'y'
		? { size: drawer.offsetHeight, screen: innerHeight }
		: { size: drawer.offsetWidth, screen: innerWidth };
}

/** False for the backdrop, whose events go to the dialog element too. */
export function isInside(drawer: HTMLElement, { clientX, clientY }: MouseEvent) {
	const { left, right, top, bottom } = drawer.getBoundingClientRect();
	return clientX >= left && clientX <= right && clientY >= top && clientY <= bottom;
}

/** Whether something from `target` up to the drawer can scroll when a finger moves outward. */
function canScroll(target: Element, drawer: Element, side: Side) {
	for (let element: Element | null = target; element; element = element.parentElement) {
		const style = getComputedStyle(element);
		const { axis, outward } = sides[side];
		const overflow = axis === 'y' ? style.overflowY : style.overflowX;
		if (overflow === 'auto' || overflow === 'scroll') {
			const left =
				axis === 'y'
					? element.scrollHeight - element.clientHeight
					: element.scrollWidth - element.clientWidth;
			// In right-to-left text, `scrollLeft` counts down from 0.
			const scrolled =
				axis === 'y'
					? element.scrollTop
					: element.scrollLeft + (style.direction === 'rtl' ? left : 0);
			// A finger moving down or right scrolls back towards the start.
			if (outward > 0 ? scrolled > 1 : left - scrolled > 1) return true;
		}
		if (element === drawer) return false;
	}
	return false;
}
