import { onDestroy } from 'svelte';
import type { Attachment } from 'svelte/attachments';
import { on } from 'svelte/events';
import { focus } from '../focus.svelte.js';
import { hover } from '../hover.svelte.js';
import { nextOpenDelay, type OpenDelaySignalType, type OpenDelayState } from './rules.js';

/** Nothing has a default. Delays are in milliseconds and may be getters, to follow a prop. */
export interface OpenDelayOptions {
	/** How long the pointer has to stay on the trigger. Keyboard focus does not wait. */
	readonly openDelay: number;
	/**
	 * How long it stays after the pointer and focus have left. It is also the time to cross a gap
	 * between the trigger and the popup, so with 0 no one can reach a popup that is not touching.
	 */
	readonly closeDelay: number;
	/** Those that take turns, or `null` if this one has nothing to do with others. */
	readonly group: OpenDelayGroup | null;
}

/**
 * Opens and closes something on hover and keyboard focus. It shows nothing by itself: render or
 * reveal the popup while `isOpen`. `rules.ts` has every transition.
 */
class OpenDelay {
	readonly #options: OpenDelayOptions;
	readonly #group: OpenDelayGroup | null;
	/** Decisions read this. While a component is being destroyed, `$state` can give an old value. */
	#state: OpenDelayState = { name: 'closed' };
	#isOpen = $state.raw(false);
	/** What keeps it open: the pointer or focus, on one element each. */
	readonly #holds = new Set<object>();
	#timer: ReturnType<typeof setTimeout> | undefined;
	#lastTrigger: HTMLElement | undefined;
	/** The modal dialogs that were there when it opened. */
	#modalsBelow: readonly Element[] = [];

	constructor(options: OpenDelayOptions) {
		this.#options = options;
		this.#group = options.group;
		onDestroy(this.close);
	}

	/** Whether the popup should be on the screen, also while it waits to close. */
	get isOpen() {
		return this.#isOpen;
	}

	/** The trigger that was used last, to place the popup next to. Not reactive. */
	get triggerElement() {
		return this.#lastTrigger;
	}

	/** Whether a modal dialog opened over it, so that nobody can reach it. */
	get isCovered() {
		return openModals().some((modal) => !this.#modalsBelow.includes(modal));
	}

	/**
	 * For the element that opens it. More than one element may share it. Taking the attachment off
	 * the one in use, or removing that element, closes the popup at once.
	 */
	trigger: Attachment<HTMLElement> = (node) => {
		this.#lastTrigger ??= node;
		const pointer = {};
		const focused = {};
		const offs = [
			hover(() => ({
				onhoverstart: () => {
					this.#lastTrigger = node;
					this.#hold(pointer, this.#group?.isWarm ? 'pointwarm' : 'point');
				},
				onhoverend: () => this.#release(pointer)
			}))(node),
			focus(() => ({
				onfocusvisiblestart: ({ event }) => {
					// A key after a mouse click can make old focus visible. Nobody moved here just now.
					if (event?.type === 'keydown') return;
					// A dialog or popover that closed gave it back. Nobody came to see this one.
					if (event instanceof FocusEvent && isInClosedLayer(event.relatedTarget)) return;
					this.#lastTrigger = node;
					this.#hold(focused, 'now');
				},
				onfocusvisibleend: () => this.#release(focused)
			}))(node)
		];
		return () => {
			for (const off of offs) off?.();
			if (this.#lastTrigger !== node) return;
			this.close();
			this.#lastTrigger = undefined;
		};
	};

	/** For what opens. The pointer on it, or visible focus inside it, keeps it open. */
	popup: Attachment<HTMLElement> = (node) => {
		const pointer = {};
		const focused = {};
		const offs = [
			hover(() => ({
				onhoverstart: () => this.#hold(pointer, 'point'),
				onhoverend: () => this.#release(pointer)
			}))(node),
			on(node, 'focusin', ({ target }) => {
				if (target instanceof Element && target.matches(':focus-visible')) {
					this.#hold(focused, 'now');
				}
			}),
			on(node, 'focusout', () => this.#release(focused))
		];
		return () => {
			for (const off of offs) off?.();
			this.#release(focused);
		};
	};

	/** Opens it at once. It then closes like any other, after the pointer or focus was on it. */
	open = () => this.#send('now');

	/** Closes it at once. A pointer or focus that is still there does not open it again. */
	close = () => {
		this.#holds.clear();
		this.#send('dismiss');
	};

	#hold(by: object, signal: OpenDelaySignalType) {
		this.#holds.add(by);
		this.#send(signal);
	}

	#release(by: object) {
		this.#holds.delete(by);
		if (this.#holds.size === 0) this.#send('release');
	}

	#send(type: OpenDelaySignalType) {
		const step = nextOpenDelay(this.#state, { type });
		if (!step) return;
		this.#state = step.state;

		clearTimeout(this.#timer);
		const { name } = step.state;
		if (name === 'waitingtoopen' || name === 'waitingtoclose') {
			const delay = name === 'waitingtoopen' ? 'openDelay' : 'closeDelay';
			this.#timer = setTimeout(() => this.#send('timeup'), this.#options[delay]);
		}

		for (const action of step.actions) {
			this.#isOpen = action.type === 'open';
			if (action.type === 'open') {
				this.#modalsBelow = openModals();
				showing.push(this);
				if (showing.length === 1) addEventListener('keydown', escape, { capture: true });
				this.#group?.opened(this);
			} else {
				showing.splice(showing.indexOf(this), 1);
				if (showing.length === 0) removeEventListener('keydown', escape, { capture: true });
				this.#group?.closed(this);
			}
		}
	}
}

/** Everything open on the page, latest last. Only events fill it, so it stays empty on a server. */
const showing: OpenDelay[] = [];

const isInClosedLayer = (from: EventTarget | null) =>
	from instanceof Element &&
	from.closest('dialog:not([open]), [popover]:not(:popover-open)') !== null;

const openModals = () => [...document.querySelectorAll(':modal')];

/**
 * One Escape closes the latest one and nothing else. It runs before every other handler and
 * prevents the default, which the dialogs and popovers of this library, and the browser's own,
 * take to mean that the key is used up. So it needs no provider.
 */
function escape(event: KeyboardEvent) {
	// While composing text, Escape belongs to the input method. Safari only tells by the key code.
	const composing = event.isComposing || event.keyCode === 229;
	if (event.key !== 'Escape' || event.defaultPrevented || composing) return;
	// Browsers may not report that the pointer left when a dialog opens over it.
	while (showing.at(-1)?.isCovered) showing.at(-1)?.close();
	const latest = showing.at(-1);
	if (!latest) return;
	event.preventDefault();
	// Holding the key down is one press.
	if (!event.repeat) latest.close();
}

/**
 * Those that take turns, such as every tooltip of a page. Opening one closes the one before it, and
 * while one is open or has just closed, the pointer opens the next without the open delay.
 */
class OpenDelayGroup {
	#open: OpenDelay | undefined;
	#closedAt = -Infinity;

	constructor(readonly options: { readonly skipDelayFor: number }) {}

	/** Whether the pointer opens the next one without waiting. */
	get isWarm() {
		return (
			this.#open !== undefined ||
			performance.now() - this.#closedAt < this.options.skipDelayFor
		);
	}

	/** Called by `OpenDelay`. */
	opened(delay: OpenDelay) {
		const before = this.#open;
		this.#open = delay;
		before?.close();
	}

	/** Called by `OpenDelay`. */
	closed(delay: OpenDelay) {
		if (this.#open !== delay) return;
		this.#open = undefined;
		this.#closedAt = performance.now();
	}
}

export type { OpenDelay, OpenDelayGroup };

/** Call it while a component initialises. It closes when that component is destroyed. */
export function createOpenDelay(options: OpenDelayOptions) {
	return new OpenDelay(options);
}

/**
 * Create it anywhere: in a module for the whole page, or in the component whose parts take turns.
 * `skipDelayFor` is how many milliseconds after one closes the next still opens at once.
 */
export function createOpenDelayGroup(options: { readonly skipDelayFor: number }) {
	return new OpenDelayGroup(options);
}
