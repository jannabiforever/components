import type { Side } from '../anchored/place.js';
import type { CheckboxState } from '../checkbox/index.js';
import { createContext, onDestroy, tick } from 'svelte';
import { createAttachmentKey } from 'svelte/attachments';
import { on } from 'svelte/events';
import type { StackClosing } from '../layers/close-rules.js';
import { getLayerOwner, getLayerStack, hasLayerStack, type PopoverLayer } from '../layers/stack.svelte.js';
import { findByTypeahead, isTyping, noTypeahead, typeLetter } from '../list/typeahead.js';
import { moveForKey, moveTarget, type RovingMove } from '../roving/index.js';
import { isHeadingTo, place, type Box, type Placement, type Point } from './geometry.js';
import {
	createMenuMachine,
	focusAfterClose,
	nextMenu,
	type AfterSelect,
	type CloseCause,
	type ClosedBy,
	type MenuChoices,
	type MenuSignal,
	type MenuState,
	type SelectableKind
} from './menu-rules.js';

export type MenuOptions = {
	/** Unique in the page, and the same on the server. Use `$props.id()`. */
	readonly id: string;
	readonly choices: MenuChoices;
	readonly onopen?: (() => void) | undefined;
	/** Runs after focus has moved. */
	readonly onclose?: ((by: ClosedBy) => void) | undefined;
	/**
	 * Whether an element outside the menu still counts as part of it, so that pressing or focusing it
	 * does not close the menu. The trigger always does. For the other triggers of a menubar.
	 */
	readonly isInside?: ((element: Element) => boolean) | undefined;
	/**
	 * An arrow key pointed out of the menu: left in the first menu, or right on an item without a
	 * submenu. For a menubar, which then opens the menu beside this one.
	 */
	readonly onarrowout?: ((to: 'previous' | 'next') => void) | undefined;
};

export type OpenOptions = {
	/** What the menu is placed beside: the trigger if left out, or a point for a context menu. */
	readonly at?: Element | Point | undefined;
	/** The item to start on. A pointer starts on none, so that nothing looks chosen already. */
	readonly highlight?: 'first' | 'last' | 'none' | undefined;
};

/** How long the pointer rests on an item before its submenu opens. */
const SUBMENU_DELAY = 100;
/** How long the pointer may stop on its way to a submenu before the item under it takes over. */
const HEADING_REST = 150;
/** A touch click can come 300 ms after the release. */
const CLICK_WAIT = 400;

const machine = createMenuMachine<MenuItem>();

/**
 * A menu with all of its submenus. It draws nothing: spread `trigger.props`, `root.props` and the
 * `props` of each item onto your own elements.
 */
export class Menu {
	readonly #options: () => MenuOptions;
	#state = $state.raw<MenuState<MenuItem>>({ name: 'closed' });
	/** The first menu. */
	readonly root: MenuLevel;
	readonly trigger: MenuTrigger;
	/** What the first menu is placed beside. */
	anchor: Element | Point | undefined;
	/** Gets focus back. */
	#opener: HTMLElement | undefined;

	/** Dialogs and popovers share this, so that Escape reaches them in order. Optional. */
	readonly #layers = hasLayerStack() ? getLayerStack() : undefined;
	readonly #owner = getLayerOwner();
	readonly #layer = this.#createLayer();
	#createLayer() {
		const choices = () => this.#options().choices;
		return {
			kind: 'popover',
			// The menu closes itself, so this is about the layers below it.
			get outsideClick() {
				return choices().outsideClick === 'close-only' ? 'stay' : 'close';
			},
			contains: (target) => this.contains(target),
			hide: () => this.close('layers:closed'),
			// The menu reports its own causes, which are in rules/menu.md.
			closed: (_: StackClosing<'popover'> | { readonly cause: 'menu:closed' }) => {}
		} as const satisfies PopoverLayer;
	}
	/** Something opened from the menu, such as a dialog, is above it and has its own ways out. */
	get #covered() {
		return this.#layers !== undefined && this.#layers.layers.at(-1) !== this.#layer;
	}
	#typeahead = noTypeahead;
	#submenuTimer: ReturnType<typeof setTimeout> | undefined;
	#restTimer: ReturnType<typeof setTimeout> | undefined;
	#pointer: Point | undefined;
	/** Where the pointer last was on the item whose submenu is open. */
	#leftAt: Point | undefined;

	constructor(options: () => MenuOptions) {
		this.#options = options;
		this.root = new MenuLevel(this, undefined);
		this.trigger = new MenuTrigger(this);
		onDestroy(() => this.close('app:removed'));
	}

	get id() {
		return this.#options().id;
	}

	get state() {
		return this.#state;
	}

	get open() {
		return this.#state.name !== 'closed';
	}

	/** Opens the menu. If it is open already, this only moves it. */
	show({ at, highlight = 'none' }: OpenOptions = {}) {
		this.anchor = at ?? this.trigger.element;
		if (!this.open) {
			const focused = document.activeElement;
			this.#opener =
				this.trigger.element ?? (focused instanceof HTMLElement ? focused : undefined);
			this.#leftAt = undefined;
			this.#pointer = undefined;
		}
		this.send({ type: 'open' });
		this.root.move();
		this.root.start(highlight);
	}

	close(cause: CloseCause = 'app:close') {
		this.send({ type: 'close', cause });
	}

	send(signal: MenuSignal<MenuItem>) {
		const before = this.#state;
		const next = nextMenu(machine, this.#options().choices, before, signal);
		if (!next || next === before) return;
		this.#state = next;
		clearTimeout(this.#submenuTimer);
		clearTimeout(this.#restTimer);
		// Focus moves before Svelte removes the closed parts, or it would be lost with them.
		if (next.name === 'closed') {
			this.#typeahead = noTypeahead;
			if (signal.type !== 'close' || focusAfterClose[signal.cause] === 'opener') {
				this.#opener?.focus({ preventScroll: true });
			}
		} else {
			this.focusCurrent();
		}
		if ((before.name === 'closed') !== (next.name === 'closed')) {
			if (next.name === 'closed') {
				this.#layers?.close(this.#layer, { cause: 'menu:closed' });
				this.#options().onclose?.(closedBy(signal));
			} else {
				this.#layers?.open(this.#layer, this.#owner(), this.#opener ?? null);
				this.#options().onopen?.();
			}
		}
	}

	/** The item with focus. */
	get #focused(): MenuItem | undefined {
		const state = this.#state;
		if (state.name === 'closed') return undefined;
		return state.name === 'item' ? state.active : state.parents.at(-1);
	}

	focusCurrent() {
		(this.#focused?.element ?? this.root.element)?.focus({ preventScroll: this.#byPointer });
	}
	/** An item under the pointer is in view already, and scrolling would move it away. */
	#byPointer = false;

	#highlight(item: MenuItem | undefined) {
		if (item) this.send({ type: 'highlight', depth: item.level.depth, item });
	}

	/** Runs an item, however it was chosen. */
	activate(item: MenuItem, byKeyboard: boolean) {
		if (item.submenu) {
			this.openSubmenu(item, byKeyboard ? 'first' : 'none');
			return;
		}
		this.#highlight(item);
		// Close first, so that what the item opens can take focus and give it back to the opener.
		this.send({
			type: 'select',
			then: item.then ?? this.#options().choices.select[item.kind]
		});
	}

	openSubmenu(item: MenuItem, highlight: 'first' | 'none') {
		const state = this.#state;
		if (state.name === 'closed' || !item.submenu || item.disabled) return;
		if (!state.parents.includes(item)) {
			this.#highlight(item);
			this.send({ type: 'opensub' });
		}
		item.submenu.start(highlight);
	}

	onkeydown = (event: KeyboardEvent) => {
		if (event.defaultPrevented || event.isComposing || this.#state.name === 'closed') return;
		// Keys typed into a search field inside the menu belong to the field.
		if (event.target instanceof Element && event.target.matches('input, textarea, select')) {
			if (event.key !== 'Escape' && event.key !== 'Tab') return;
		}
		this.#byPointer = false;
		const { choices } = this.#options();
		const item = this.#focused;
		const level = item?.level ?? this.root;
		const rtl =
			level.element !== undefined && getComputedStyle(level.element).direction === 'rtl';
		const typing = isTyping(this.#typeahead, event.timeStamp);

		if (event.key === 'Tab') {
			if (choices.tab === 'ignore') event.preventDefault();
			else this.close('user:tab');
			return;
		}
		if (event.key === 'Escape') {
			const next = nextMenu(machine, choices, this.#state, { type: 'escape' });
			// Closing the whole menu may close the layer below too, which only the stack knows.
			if (next?.name === 'closed' && this.#layers) return;
			event.preventDefault();
			// Holding the key down counts as one press.
			if (!event.repeat) this.send({ type: 'escape' });
			return;
		}
		if (event.ctrlKey || event.metaKey || event.altKey) return;

		const move = moveForKey('vertical', rtl ? 'rtl' : 'ltr', event.key);
		if (move) this.#highlight(this.target(level, item, move));
		else if (event.key === (rtl ? 'ArrowLeft' : 'ArrowRight')) {
			if (item?.submenu) this.openSubmenu(item, 'first');
			else this.#options().onarrowout?.('next');
		} else if (event.key === (rtl ? 'ArrowRight' : 'ArrowLeft')) {
			if (level === this.root && !this.#submenuIsOpen) this.#options().onarrowout?.('previous');
			else this.send({ type: 'closesub' });
		} else if (event.key === 'Enter' || (event.key === ' ' && !typing)) {
			// The key that opened the menu may still be down.
			if (!event.repeat) item?.element?.click();
		} else if ([...event.key].length === 1) {
			this.#typeahead = typeLetter(this.#typeahead, event.key, event.timeStamp);
			const items = level.items();
			const active = item ? items.indexOf(item) : -1;
			const labels = items.map((value) => ({
				value,
				label: value.text.trim(),
				disabled: value.disabled && choices.disabledItems === 'skip'
			}));
			this.#highlight(items[findByTypeahead(labels, active, this.#typeahead.query)]);
		} else return;
		event.preventDefault();
	};

	/** Where a move from an item goes. From nowhere, `next` starts at the first item. */
	target(level: MenuLevel, from: MenuItem | undefined, move: RovingMove) {
		return moveTarget(this.#options().choices, level.items(), from, move);
	}

	get #submenuIsOpen() {
		return this.#state.name !== 'closed' && this.#state.parents.length > 0;
	}

	onitempointermove(item: MenuItem, event: PointerEvent) {
		const state = this.#state;
		if (event.pointerType === 'touch' || state.name === 'closed') return;
		const now = { x: event.clientX, y: event.clientY };
		// Browsers also report a move when the page moves under a still pointer.
		if (this.#pointer?.x === now.x && this.#pointer.y === now.y) return;
		this.#pointer = now;

		const opened = state.parents.at(-1);
		if (state.parents.includes(item)) {
			clearTimeout(this.#restTimer);
			this.#leftAt = now;
			if (item !== opened || state.name === 'item') {
				this.#byPointer = true;
				this.send({ type: 'unhighlight', depth: item.level.depth + 1 });
			}
			return;
		}
		const submenu = opened?.submenu?.element;
		if (
			submenu &&
			this.#leftAt &&
			item.level === opened?.level &&
			isHeadingTo(submenu.getBoundingClientRect(), this.#leftAt, now)
		) {
			clearTimeout(this.#restTimer);
			this.#restTimer = setTimeout(() => this.#hover(item), HEADING_REST);
			return;
		}
		this.#hover(item);
	}

	#hover(item: MenuItem) {
		clearTimeout(this.#restTimer);
		const passOver = item.disabled && this.#options().choices.disabledItems === 'skip';
		if (passOver || (this.#state.name === 'item' && this.#state.active === item)) return;
		this.#byPointer = true;
		this.#highlight(item);
		if (item.submenu && !item.disabled) {
			this.#leftAt = this.#pointer;
			this.#submenuTimer = setTimeout(() => this.openSubmenu(item, 'none'), SUBMENU_DELAY);
		}
	}

	onitempointerleave(item: MenuItem, event: PointerEvent) {
		if (event.pointerType === 'touch') return;
		clearTimeout(this.#restTimer);
		if (this.#state.name === 'item' && this.#state.active === item) {
			this.#byPointer = true;
			this.send({ type: 'unhighlight', depth: item.level.depth });
		}
	}

	/** Whether an element is in the menu, or counts as part of it. */
	contains(target: EventTarget | null): boolean {
		return (
			target instanceof Node &&
			(this.root.element?.contains(target) ||
				this.trigger.element?.contains(target) ||
				(target instanceof Element && this.#options().isInside?.(target)) ||
				false)
		);
	}

	/** Watches for the ways out of the menu that do not go through it. */
	listenOutside(content: HTMLElement) {
		const view = content.ownerDocument.defaultView ?? window;
		const listeners = new AbortController();
		const { signal } = listeners;
		const isOutside = (target: EventTarget | null) =>
			target instanceof Node && !this.#covered && !this.contains(target);

		const closeFrom = (event: PointerEvent) => {
			if (!isOutside(event.target)) return;
			// Right-clicking elsewhere always goes through, or it would take two clicks.
			if (this.#options().choices.outsideClick === 'close-only' && event.button === 0) {
				swallowClick(view, event);
				this.#layers?.ignorePress();
			}
			this.close('user:outside');
		};
		view.addEventListener(
			'pointerdown',
			(event) => event.pointerType !== 'touch' && closeFrom(event),
			{ capture: true, signal }
		);
		// A touch may turn out to be a scroll, which is not a wish to close.
		view.addEventListener(
			'pointerup',
			(event) => event.pointerType === 'touch' && closeFrom(event),
			{ capture: true, signal }
		);
		// Safari on a Mac does not focus a pressed button but something around it. That would close the
		// menu before the click on the trigger, which would then open it again.
		view.addEventListener(
			'mousedown',
			(event) => {
				const { target } = event;
				if (target instanceof Node && !content.contains(target) && this.contains(target)) {
					event.preventDefault();
				}
			},
			{ capture: true, signal }
		);
		content.addEventListener(
			'focusout',
			(event) => {
				if (event.relatedTarget && isOutside(event.relatedTarget)) {
					this.close('browser:focus-left');
				}
			},
			{ signal }
		);
		return () => listeners.abort();
	}
}

function closedBy(signal: MenuSignal<MenuItem>): ClosedBy {
	if (signal.type === 'close') return signal.cause;
	return signal.type === 'escape' ? 'user:escape' : 'user:select';
}

/** Keeps the rest of a click from reaching the page. */
function swallowClick(view: Window, down: PointerEvent) {
	const listeners = new AbortController();
	const swallow = (event: Event) => {
		event.stopImmediatePropagation();
		event.preventDefault();
		if (event.type === 'click') listeners.abort();
		// No click follows a drag, and the next one must not be lost.
		else if (event.type === 'pointerup' || event.type === 'pointercancel') {
			setTimeout(() => listeners.abort(), CLICK_WAIT);
		}
	};
	for (const type of ['mousedown', 'pointerup', 'pointercancel', 'mouseup', 'click']) {
		view.addEventListener(type, swallow, { capture: true, signal: listeners.signal });
	}
	swallow(down);
}

export class MenuTrigger {
	readonly #menu: Menu;
	element: HTMLElement | undefined;

	constructor(menu: Menu) {
		this.#menu = menu;
	}

	readonly #attach = {
		[createAttachmentKey()]: (element: HTMLElement) => {
			this.element = element;
			return () => (this.element = undefined);
		}
	};

	/** For a `<button>`. */
	readonly props = $derived.by(() => ({
		type: 'button' as const,
		id: `${this.#menu.id}-trigger`,
		'aria-haspopup': 'menu' as const,
		'aria-expanded': this.#menu.open,
		'aria-controls': this.#menu.open ? this.#menu.root.id : undefined,
		'data-state': this.#menu.open ? ('open' as const) : ('closed' as const),
		onclick: this.#onclick,
		onkeydown: this.#onkeydown,
		...this.#attach
	}));

	#onclick = (event: MouseEvent) => {
		if (event.defaultPrevented) return;
		if (this.#menu.open) this.#menu.close('user:trigger');
		// A click without a pointer comes from the keyboard or a screen reader.
		else this.#menu.show({ highlight: event.detail === 0 ? 'first' : 'none' });
	};

	#onkeydown = (event: KeyboardEvent) => {
		// A held Enter would open and close the menu again and again.
		if (event.key === 'Enter' && event.repeat) event.preventDefault();
		if (event.defaultPrevented || (event.key !== 'ArrowDown' && event.key !== 'ArrowUp')) return;
		event.preventDefault();
		this.#menu.show({ highlight: event.key === 'ArrowDown' ? 'first' : 'last' });
	};
}

let count = 0;
/** Only for what is inside an open menu. A server never renders that, so the ids cannot differ. */
const nextId = () => `menu-${++count}`;

/** The first menu or one submenu. */
export class MenuLevel {
	readonly menu: Menu;
	/** The level that this submenu belongs to. */
	readonly above: MenuLevel | undefined;
	/** The item that opens this submenu, once it is on the page. */
	opener = $state.raw<MenuItem>();
	element: HTMLElement | undefined;
	/** Places it again, such as after `menu.anchor` changed. */
	move: () => void = () => {};
	readonly #items = new Set<MenuItem>();
	readonly #id = nextId();
	#side = $state.raw<Side>();

	constructor(menu: Menu, above: MenuLevel | undefined) {
		this.menu = menu;
		this.above = above;
	}

	get id(): string {
		return this.above ? this.#id : `${this.menu.id}-menu`;
	}

	get depth(): number {
		return this.above ? this.above.depth + 1 : 0;
	}

	/** Render the menu only while this is true. */
	readonly open: boolean = $derived.by(() => {
		const { state } = this.menu;
		if (state.name === 'closed') return false;
		return !this.above || (this.opener !== undefined && state.parents.includes(this.opener));
	});

	add(item: MenuItem) {
		this.#items.add(item);
		return () => this.#items.delete(item);
	}

	/** In the order they are on the page. */
	items(): readonly MenuItem[] {
		return [...this.#items]
			.filter((item) => item.element)
			.sort((a, b) =>
				a.element!.compareDocumentPosition(b.element!) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1
			);
	}

	/** Highlights an item once the menu is on the page. */
	async start(highlight: 'first' | 'last' | 'none') {
		await tick();
		if (!this.open) return;
		const item = highlight === 'none' ? undefined : this.menu.target(this, undefined, highlight);
		if (item) this.menu.send({ type: 'highlight', depth: this.depth, item });
		else this.menu.focusCurrent();
	}

	/** Spread it onto the element that holds the items. `placement` is ignored beside a point. */
	props(placement: Placement, gap = 0) {
		return {
			id: this.id,
			role: 'menu' as const,
			tabindex: -1,
			// Above everything, even a dialog. Not "auto", or the browser would close it by its own rules.
			popover: 'manual' as const,
			'aria-labelledby': this.above ? this.opener?.id : this.#triggerId,
			'data-side': this.#side,
			onkeydown: this.above ? undefined : this.menu.onkeydown,
			[this.#attachKey]: this.#attachment(placement, gap)
		};
	}
	readonly #attachKey = createAttachmentKey();

	get #triggerId() {
		return this.menu.trigger.element ? this.menu.trigger.props.id : undefined;
	}

	/** Kept while the placement stays the same, so that a change elsewhere does not reopen it. */
	#attachment({ side, align }: Placement, gap: number) {
		const key = `${side} ${align} ${gap}`;
		if (this.#kept?.key !== key) {
			this.#kept = { key, attach: (element) => this.#show(element, { side, align }, gap) };
		}
		return this.#kept.attach;
	}
	#kept: { key: string; attach: (element: HTMLElement) => () => void } | undefined;

	#show(element: HTMLElement, placement: Placement, gap: number) {
		this.element = element;
		const move = () => this.#place(element, placement, gap);
		this.move = move;
		element.showPopover();
		move();
		const listeners = new AbortController();
		const { signal } = listeners;
		window.addEventListener('resize', move, { signal });
		window.addEventListener(
			'scroll',
			(event) => {
				// Scrolling the innermost menu moves nothing.
				if (event.target !== element) move();
			},
			{ capture: true, passive: true, signal }
		);
		const resized = new ResizeObserver(move);
		resized.observe(element);
		const stopOutside = this.above ? undefined : this.menu.listenOutside(element);
		return () => {
			listeners.abort();
			resized.disconnect();
			stopOutside?.();
			this.move = () => {};
			this.element = undefined;
		};
	}

	#place(element: HTMLElement, placement: Placement, gap: number) {
		const anchor = this.above ? this.opener?.element : this.menu.anchor;
		if (!anchor) return;
		const rtl = getComputedStyle(element).direction === 'rtl';
		const style = element.style;
		style.position = 'fixed';
		style.inset = 'auto';
		style.margin = '0';
		const isPoint = !(anchor instanceof Element);
		const { side, x, y } = place(
			isPoint ? pointBox(anchor) : anchor.getBoundingClientRect(),
			{ width: element.offsetWidth, height: element.offsetHeight },
			{ width: document.documentElement.clientWidth, height: window.innerHeight },
			mirror(isPoint ? { side: 'bottom', align: 'start' } : placement, rtl),
			isPoint ? 0 : gap
		);
		style.left = `${x}px`;
		style.top = `${y}px`;
		this.#side = side;
	}
}

const pointBox = ({ x, y }: Point): Box => ({ left: x, right: x, top: y, bottom: y });

function mirror({ side, align }: Placement, rtl: boolean): Placement {
	if (!rtl) return { side, align };
	if (side === 'left') return { side: 'right', align };
	if (side === 'right') return { side: 'left', align };
	return { side, align: align === 'start' ? 'end' : align === 'end' ? 'start' : 'center' };
}

export type MenuItemOptions = {
	readonly disabled?: boolean | undefined;
	/** Runs when the item is chosen. By then the menu has closed, unless it stays open. */
	readonly onselect?: (() => void) | undefined;
	/** Overrides `choices.select` for this item. */
	readonly then?: AfterSelect | undefined;
	/** What typing matches. The text of the element if left out. */
	readonly text?: string | undefined;
};

export class MenuItem {
	readonly level: MenuLevel;
	readonly kind: SelectableKind;
	/** The submenu that this item opens. */
	readonly submenu: MenuLevel | undefined;
	readonly id = nextId();
	element: HTMLElement | undefined;
	readonly #options: () => MenuItemOptions;

	constructor(
		level: MenuLevel,
		options: () => MenuItemOptions,
		{ kind = 'item', submenu }: { kind?: SelectableKind; submenu?: MenuLevel } = {}
	) {
		this.level = level;
		this.kind = kind;
		this.submenu = submenu;
		this.#options = options;
	}

	get disabled() {
		return this.#options().disabled ?? false;
	}

	get then() {
		return this.#options().then;
	}

	get text() {
		return this.#options().text ?? this.element?.textContent ?? '';
	}

	/** Focus is on this item, or in the submenu it opened. */
	readonly highlighted: boolean = $derived.by(() => {
		const { state } = this.level.menu;
		if (state.name === 'closed') return false;
		return state.parents.includes(this) || (state.name === 'item' && state.active === this);
	});

	readonly #attach = {
		[createAttachmentKey()]: (element: HTMLElement) => {
			this.element = element;
			const remove = this.level.add(this);
			if (this.submenu) this.submenu.opener = this;
			const { menu } = this.level;
			const move = on(element, 'pointermove', (event) => menu.onitempointermove(this, event));
			const leave = on(element, 'pointerleave', (event) => menu.onitempointerleave(this, event));
			return () => {
				remove();
				move();
				leave();
				this.element = undefined;
			};
		}
	};

	readonly props = $derived.by(() => ({
		id: this.id,
		role: 'menuitem' as 'menuitem' | 'menuitemcheckbox' | 'menuitemradio',
		tabindex: -1,
		'aria-disabled': this.disabled || undefined,
		'data-disabled': this.disabled ? '' : undefined,
		'data-highlighted': this.highlighted ? '' : undefined,
		'aria-haspopup': this.submenu ? ('menu' as const) : undefined,
		'aria-expanded': this.submenu?.open,
		'aria-controls': this.submenu?.open ? this.submenu.id : undefined,
		onclick: this.#onclick,
		...this.#attach
	}));

	#onclick = (event: MouseEvent) => {
		if (this.disabled) {
			event.preventDefault();
			return;
		}
		if (event.defaultPrevented) return;
		this.level.menu.activate(this, event.detail === 0);
		if (!this.submenu) this.#options().onselect?.();
	};
}

const [getLevel, setLevel] = createContext<MenuLevel>();
const [getSubmenu, setSubmenu] = createContext<MenuLevel>();
const [getGroup, setGroup] = createContext<MenuGroup>();

/*
 * Call these while a component initialises. They find each other through context, so an item always
 * belongs to the menu it is written in.
 */

/** Makes a menu. What is below the calling component belongs to its first level. */
export function createMenu(options: () => MenuOptions): Menu {
	const menu = new Menu(options);
	setLevel(menu.root);
	return menu;
}

/** The menu around the calling component. */
export const getMenu = (): Menu => getLevel().menu;

/** Goes around `createSubmenuTrigger` and `enterSubmenu`. */
export function createSubmenu(): MenuLevel {
	const above = getLevel();
	return setSubmenu(new MenuLevel(above.menu, above));
}

/** The item that opens the submenu around it. */
export function createSubmenuTrigger(
	options: () => Pick<MenuItemOptions, 'disabled' | 'text'>
): MenuItem {
	const submenu = getSubmenu();
	return new MenuItem(submenu.above ?? submenu, options, { submenu });
}

/** The submenu around the calling component. What is below the component belongs to it. */
export const enterSubmenu = (): MenuLevel => setLevel(getSubmenu());

export const createMenuItem = (options: () => MenuItemOptions): MenuItem =>
	new MenuItem(getLevel(), options);

/** ARIA has its own word for it. */
const mixed = (checked: CheckboxState) => (checked === 'indeterminate' ? 'mixed' : checked);

export function createCheckboxItem(
	options: () => MenuItemOptions & {
		readonly checked: CheckboxState;
		readonly oncheckedchange: (checked: boolean) => void;
	}
) {
	const item = new MenuItem(
		getLevel(),
		() => {
			const { checked, oncheckedchange, onselect, ...rest } = options();
			return {
				...rest,
				onselect: () => {
					oncheckedchange(checked !== true);
					onselect?.();
				}
			};
		},
		{ kind: 'checkbox' }
	);
	return {
		get props() {
			return {
				...item.props,
				role: 'menuitemcheckbox' as const,
				'aria-checked': mixed(options().checked)
			};
		}
	};
}

export function createRadioItem(
	options: () => MenuItemOptions & {
		readonly checked: boolean;
		readonly onchoose: () => void;
	}
) {
	const item = new MenuItem(
		getLevel(),
		() => {
			const { checked, onchoose, onselect, ...rest } = options();
			return {
				...rest,
				onselect: () => {
					if (!checked) onchoose();
					onselect?.();
				}
			};
		},
		{ kind: 'radio' }
	);
	return {
		get props() {
			return { ...item.props, role: 'menuitemradio' as const, 'aria-checked': mixed(options().checked) };
		}
	};
}

export class MenuGroup {
	readonly #id = nextId();
	#labelled = $state(false);

	readonly props = $derived.by(() => ({
		role: 'group' as const,
		'aria-labelledby': this.#labelled ? this.#id : undefined
	}));

	readonly labelProps = {
		id: this.#id,
		role: 'presentation' as const,
		[createAttachmentKey()]: () => {
			this.#labelled = true;
			return () => (this.#labelled = false);
		}
	};
}

export const createMenuGroup = (): MenuGroup => setGroup(new MenuGroup());

/** Spread onto the label. It names the group around it. */
export const getMenuGroup = (): MenuGroup => getGroup();
