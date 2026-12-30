import { createContext, tick } from 'svelte';
import { createMenu, type Menu, type MenuOptions } from '../menu/index.js';
import {
	LONG_PRESS,
	LONG_PRESS_SLOP,
	openedBy,
	openingRules,
	touchRules,
	type TouchSignal,
	type TouchState
} from './context-menu-rules.js';

export type ContextMenuOptions = Pick<MenuOptions, 'id' | 'choices' | 'onopen' | 'onclose'> & {
	/** Leaves the area to the browser's own menu, or to an area around it. */
	readonly disabled?: boolean | undefined;
};

/** A menu for an area of the page. It draws nothing: spread `areaProps` onto the area. */
export class ContextMenu {
	/** The menu itself, without a trigger: focus goes back to where it was. */
	readonly menu: Menu;
	readonly #options: () => ContextMenuOptions;
	#touch: TouchState = 'idle';

	constructor(options: () => ContextMenuOptions) {
		this.#options = options;
		this.menu = createMenu(() => ({
			...options(),
			// Lifting the finger that opened the menu is not a press outside it.
			isInside: () => this.#touch === 'held'
		}));
	}

	/**
	 * Also style `[data-context-menu]` with `-webkit-touch-callout: none`, and with
	 * `user-select: none` for touch, or iOS shows its own preview or selects text on a long press.
	 */
	readonly areaProps = $derived.by(() => {
		const { disabled } = this.#options();
		return {
			'data-context-menu': disabled
				? undefined
				: this.menu.open
					? ('open' as const)
					: ('closed' as const),
			oncontextmenu: this.#oncontextmenu,
			ontouchstart: this.#ontouchstart
		};
	});

	#oncontextmenu = (event: MouseEvent) => {
		// An area inside this one may have taken it.
		if (event.defaultPrevented || this.#options().disabled) return;
		event.preventDefault();
		const { at, highlight } = openingRules[openedBy(event, this.#touch !== 'idle')];
		this.#send('open');
		this.menu.show({
			at:
				at === 'focused-element' && event.target instanceof Element
					? event.target
					: { x: event.clientX, y: event.clientY },
			highlight
		});
		void this.#keepOnScreen();
	};

	/** The menu takes the side with more room, but does not slide when neither has enough. */
	async #keepOnScreen() {
		await tick();
		const { element } = this.menu.root;
		if (!element || element.offsetTop + element.offsetHeight <= window.innerHeight) return;
		const rtl = getComputedStyle(element).direction === 'rtl';
		this.menu.anchor = {
			x: element.offsetLeft + (rtl ? element.offsetWidth : 0),
			y: Math.max(0, window.innerHeight - element.offsetHeight)
		};
		this.menu.root.move();
	}

	#send(signal: TouchSignal) {
		this.#touch = touchRules[this.#touch][signal] ?? this.#touch;
	}

	/** iOS never sends `contextmenu`, so a long press sends it here. Elsewhere the first one wins. */
	#ontouchstart = (event: TouchEvent) => {
		const { target } = event;
		const touch = event.touches[0];
		if (this.#options().disabled || !target || !touch) return;
		if (event.touches.length > 1) {
			this.#send('stray');
			return;
		}
		this.#send('down');
		const { clientX, clientY } = touch;
		const timer = setTimeout(() => {
			if (this.#touch !== 'waiting') return;
			target.dispatchEvent(
				new PointerEvent('contextmenu', {
					bubbles: true,
					cancelable: true,
					composed: true,
					pointerType: 'touch',
					clientX,
					clientY
				})
			);
		}, LONG_PRESS);

		// On the target, which gets them even if opening the menu removed it from the area.
		const listeners = new AbortController();
		const { signal } = listeners;
		const up = (end: Event) => {
			// No click, which could follow a link or press a button in the area.
			if (this.#touch === 'held' && end.cancelable) end.preventDefault();
			clearTimeout(timer);
			listeners.abort();
			this.#send('up');
		};
		target.addEventListener(
			'touchmove',
			(move) => {
				const now = (move as TouchEvent).touches[0];
				if (now && Math.hypot(now.clientX - clientX, now.clientY - clientY) > LONG_PRESS_SLOP) {
					this.#send('stray');
				}
			},
			{ passive: true, signal }
		);
		target.addEventListener('touchend', up, { passive: false, signal });
		target.addEventListener('touchcancel', up, { signal });
	};
}

const [getContextMenu, setContextMenu] = createContext<ContextMenu>();
export { getContextMenu };

/** Call it while a component initialises. Items below that component belong to the menu. */
export const createContextMenu = (options: () => ContextMenuOptions): ContextMenu =>
	setContextMenu(new ContextMenu(options));
