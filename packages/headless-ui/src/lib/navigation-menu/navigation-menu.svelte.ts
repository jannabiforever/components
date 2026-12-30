import { createContext, tick, untrack } from 'svelte';
import type { Attachment } from 'svelte/attachments';
import { on } from 'svelte/events';
import { SvelteMap } from 'svelte/reactivity';
import { createOpenDelay, createOpenDelayGroup, type OpenDelay } from '../open-delay/index.js';
import { clicks, indexAfter, moveFor, type NavigationMenuRules } from './rules.js';

/** One navigation menu. `Value` is every panel it has, so a misspelled one does not compile. */
export class NavigationMenuHandle<Value extends string> {
	readonly #items = new SvelteMap<Value, NavigationMenuItem>();
	/** Opening one panel closes the one before it. Used by `NavigationMenu.Item`. */
	readonly group;

	constructor(readonly rules: NavigationMenuRules) {
		this.group = createOpenDelayGroup({
			skipDelayFor: rules.opens.on === 'hover' ? rules.opens.skipDelayFor : 0
		});
	}

	/** The panel that is open. */
	get value(): Value | undefined {
		for (const [value, item] of this.#items) if (item.isOpen) return value;
		return undefined;
	}

	/** Opens a panel, and closes the one that was open. */
	open(value: Value) {
		const item = this.#items.get(value);
		if (!item) throw new Error(`This navigation menu has no mounted item "${value}"`);
		item.open();
	}

	/** Closes whatever is open: `onNavigate(menu.close)`. */
	close = () => {
		for (const item of this.#items.values()) item.close();
	};

	/** Used by `NavigationMenu.Item` in an effect. */
	mount(value: Value, item: NavigationMenuItem) {
		if (untrack(() => this.#items.has(value))) {
			throw new Error(`This navigation menu has two items "${value}"`);
		}
		this.#items.set(value, item);
		return () => {
			this.#items.delete(value);
		};
	}

	/** Used by `NavigationMenu.Root` on its list. */
	bar: Attachment<HTMLElement> = (list) =>
		on(list, 'keydown', (event) => {
			// The first control of an entry is its trigger, or a link without a panel.
			const stops = [...list.children].flatMap((entry) => controlsIn(entry).slice(0, 1));
			moveFocus(event, 'bar', stops, this.rules.ends);
		});
}

/** A trigger and its panel. */
export class NavigationMenuItem {
	readonly #rules: NavigationMenuRules;
	readonly #delay: OpenDelay;
	/** Whether a click has opened it, or has confirmed that it stays open. */
	#clicked = false;
	#entry: HTMLElement | undefined;
	#trigger = $state.raw<HTMLElement>();
	#panel: HTMLElement | undefined;

	constructor(
		{ rules, group }: Pick<NavigationMenuHandle<string>, 'rules' | 'group'>,
		readonly panelId: string
	) {
		this.#rules = rules;
		// Without hover nothing starts the delays, and this gives the shared Escape order and turns.
		const { openDelay, closeDelay } =
			rules.opens.on === 'hover' ? rules.opens : { openDelay: 0, closeDelay: 0 };
		this.#delay = createOpenDelay({ openDelay, closeDelay, group });
	}

	get isOpen() {
		return this.#delay.isOpen;
	}

	/** What the panel is shown next to. */
	get triggerElement() {
		return this.#trigger;
	}

	open = () => {
		this.#clicked = true;
		this.#delay.open();
	};

	close = () => {
		this.#clicked = false;
		this.#delay.close();
	};

	/** For the element around the trigger and the panel. */
	entry: Attachment<HTMLElement> = (node) => {
		this.#entry = node;
		// Here and not on the trigger, where focus would open it as well.
		const offHover = this.#rules.opens.on === 'hover' ? this.#delay.trigger(node) : undefined;
		return () => {
			offHover?.();
			this.#entry = undefined;
		};
	};

	trigger: Attachment<HTMLElement> = (node) => {
		this.#trigger = node;
		// Set here, so that it is missing without JavaScript, when only the browser knows.
		$effect(() => node.setAttribute('aria-expanded', String(this.isOpen)));
		const offs = [
			on(node, 'click', (event) => {
				// The browser would open it by `popovertarget`, which is there for before JavaScript loads.
				event.preventDefault();
				const panel = !this.isOpen
					? 'closed'
					: this.#clicked
						? 'opened-by-click'
						: 'opened-by-hover';
				if (clicks[panel] === 'close') this.close();
				else this.open();
			}),
			on(node, 'keydown', (event) => {
				if (plainKey(event) && moveFor('bar', event.key, false) === 'enter') {
					event.preventDefault();
					void this.#enter();
				}
			}),
			// Coming back from the panel. Leaving it had started the close delay. This asks the element,
			// because `isOpen` still has its old value while an effect that closes the panel cleans up.
			on(node, 'focus', () => {
				if (this.#panel?.matches(':popover-open')) this.#delay.open();
			})
		];
		return () => {
			for (const off of offs) off();
			this.#trigger = undefined;
		};
	};

	panel: Attachment<HTMLElement> = (node) => {
		this.#panel = node;
		// The browser can have opened it before JavaScript loaded.
		if (node.matches(':popover-open')) this.open();
		const offs = [
			this.#rules.opens.on === 'hover' ? this.#delay.popup(node) : undefined,
			on(node, 'keydown', (event) =>
				moveFocus(event, 'panel', controlsIn(node), this.#rules.ends)
			),
			on(node, 'click', (event) => {
				const link = event.target instanceof Element && event.target.closest('a[href]');
				const elsewhere = event.ctrlKey || event.metaKey || event.shiftKey;
				if (link && !elsewhere && this.#rules.linkClick === 'close') this.close();
			})
		];
		$effect(() => {
			if (!this.isOpen) return;
			// Not `showPopover`, for the same reason.
			node.togglePopover(true);
			const stopWatching = this.#watchOutside();
			return () => {
				stopWatching();
				// Also when Escape or the next panel closed it.
				this.#clicked = false;
				const hadFocus = node.contains(document.activeElement);
				// Unlike `togglePopover`, it does not throw when the element was removed.
				node.hidePopover();
				if (hadFocus) this.#trigger?.focus();
			};
		});
		return () => {
			for (const off of offs) off?.();
			this.#panel = undefined;
		};
	};

	async #enter() {
		if (!this.isOpen) this.open();
		await tick();
		if (this.#panel) controlsIn(this.#panel)[0]?.focus();
	}

	#watchOutside() {
		const isOutside = ({ target }: Event) =>
			target instanceof Node && !this.#entry?.contains(target);
		let pressed = false;
		let pressedOutside = false;
		const capture = { capture: true };
		const offs = [
			on(
				document,
				'pointerdown',
				(event) => {
					pressed = true;
					pressedOutside = event.isPrimary && isOutside(event);
				},
				capture
			),
			// Selecting text and releasing outside is no click, and scrolling by touch sends none of these.
			on(
				document,
				'pointerup',
				(event) => {
					const clicked = event.isPrimary && pressedOutside && isOutside(event);
					if (clicked && this.#rules.outsideClick === 'close') this.close();
				},
				capture
			),
			on(document, 'keydown', () => (pressed = false), capture),
			on(document, 'focusout', ({ target, relatedTarget }) => {
				const left =
					target instanceof Node &&
					this.#entry?.contains(target) &&
					relatedTarget instanceof Node &&
					!this.#entry.contains(relatedTarget);
				// After a press, `outsideClick` decides.
				if (left && !pressed) this.close();
			})
		];
		return () => {
			for (const off of offs) off();
		};
	}
}

const controlsIn = (element: Element) =>
	[...element.querySelectorAll<HTMLElement>('a[href], button:enabled')].filter((control) =>
		control.checkVisibility({ visibilityProperty: true })
	);

/** With another key held, it means something else, such as going back a page. */
const plainKey = (event: KeyboardEvent) =>
	!event.defaultPrevented && !event.ctrlKey && !event.metaKey && !event.altKey && !event.shiftKey;

function moveFocus(
	event: KeyboardEvent,
	place: 'bar' | 'panel',
	stops: readonly HTMLElement[],
	ends: NavigationMenuRules['ends']
) {
	const index = stops.findIndex((stop) => stop === event.target);
	if (index < 0 || !plainKey(event)) return;
	const move = moveFor(place, event.key, getComputedStyle(stops[index]!).direction === 'rtl');
	if (!move || move === 'enter') return;
	// Also at the end, so that the page does not scroll there.
	event.preventDefault();
	const to = indexAfter(move, index, stops.length, ends);
	if (to !== undefined) stops[to]?.focus();
}

/** The item that the calling component is in. */
export const [getItem, setItem] = createContext<NavigationMenuItem>();

/**
 * Call it while a component initialises.
 *
 * ```ts
 * const menu = NavigationMenu.use<'products' | 'company'>({
 *   opens: { on: 'click' }, ends: 'stop', outsideClick: 'close', linkClick: 'close'
 * });
 * ```
 */
export function useNavigationMenu<Value extends string>(rules: NavigationMenuRules) {
	return new NavigationMenuHandle<Value>(rules);
}
