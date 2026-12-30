import { createContext } from 'svelte';
import { createAttachmentKey } from 'svelte/attachments';
import { createMenu, type ClosedBy, type Menu } from '../menu/index.js';
import { createRovingGroup, moveTarget } from '../roving/index.js';
import {
	createMenubarMachine,
	nextMenubar,
	type MenubarChoices,
	type MenubarSignal,
	type MenubarState,
	type MenuStart
} from './menubar-rules.js';

export type MenubarOptions = { readonly choices: MenubarChoices };

export type MenubarMenuOptions = {
	/** Unique in the page, and the same on the server. Use `$props.id()`. */
	readonly id: string;
	/** The menu cannot be opened. */
	readonly disabled?: boolean | undefined;
	readonly onopen?: (() => void) | undefined;
	/** `by` is `app:switch` when another menu of the bar opened instead. */
	readonly onclose?: ((by: ClosedBy) => void) | undefined;
};

const machine = createMenubarMachine<MenubarMenu>();

/** A row of menus where one is open at most. It draws nothing: spread `props` onto the row. */
export class Menubar {
	readonly #options: () => MenubarOptions;
	readonly #menus = new Set<MenubarMenu>();
	#state = $state.raw<MenubarState<MenubarMenu>>({ name: 'closed' });
	/** Tab stops at the bar once, and arrow keys move between the triggers. */
	readonly roving = createRovingGroup(() => {
		const { ends, disabledMenus } = this.choices;
		return { axis: 'horizontal', ends, disabledItems: disabledMenus, entry: 'last-focused' };
	});

	readonly props = { role: 'menubar' as const };

	constructor(options: () => MenubarOptions) {
		this.#options = options;
	}

	get choices() {
		return this.#options().choices;
	}

	get state() {
		return this.#state;
	}

	add(menu: MenubarMenu) {
		this.#menus.add(menu);
		return () => this.#menus.delete(menu);
	}

	/** Whether this is, or is in, the trigger of a menu in this bar. */
	hasTrigger(element: Element) {
		return [...this.#menus].some(({ menu }) => menu.trigger.element?.contains(element));
	}

	/** Goes to the menu beside `from`. At the end of the bar it may stay, see `choices.ends`. */
	goBeside(from: MenubarMenu, to: 'previous' | 'next') {
		const menus = [...this.#menus].sort((a, b) => {
			const [first, second] = [a.menu.trigger.element, b.menu.trigger.element];
			if (!first || !second) return 0;
			return first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
		});
		const rules = { ends: this.choices.ends, disabledItems: 'skip' } as const;
		const menu = moveTarget(rules, menus, from, to);
		if (menu) this.send({ type: 'beside', menu });
	}

	send(signal: MenubarSignal<MenubarMenu>) {
		if (signal.type !== 'closed' && signal.menu.disabled) return;
		const before = this.#state;
		const next = nextMenubar(machine, this.choices, before, signal);
		if (!next || next === before) return;
		// Before the menus change, so that what they report back is no news.
		this.#state = next;

		const same = before.name === 'open' && next.name === 'open' && before.menu === next.menu;
		if (before.name === 'open' && !same) {
			before.menu.menu.close(next.name === 'open' ? 'app:switch' : 'user:trigger');
		}
		if (next.name === 'open') {
			const { menu } = next.menu;
			// Tab then stops at this trigger, and focus goes back to it when the menu closes.
			if (!same) menu.trigger.element?.focus({ preventScroll: true });
			menu.show({ highlight: next.start });
		}
	}
}

/** One menu of the bar with its trigger. */
export class MenubarMenu {
	readonly bar: Menubar;
	/** The menu itself. Open and close it through this class, so that the bar stays in step. */
	readonly menu: Menu;
	readonly #options: () => MenubarMenuOptions;

	constructor(bar: Menubar, options: () => MenubarMenuOptions) {
		this.bar = bar;
		this.#options = options;
		this.menu = createMenu(() => ({
			id: options().id,
			choices: bar.choices.menus,
			onopen: () => options().onopen?.(),
			onclose: (by) => {
				bar.send({ type: 'closed', menu: this });
				options().onclose?.(by);
			},
			onarrowout: (to) => bar.goBeside(this, to),
			isInside: (element) => bar.hasTrigger(element)
		}));
	}

	get disabled() {
		return this.#options().disabled ?? false;
	}

	get open() {
		return this.menu.open;
	}

	show(start: MenuStart = 'first') {
		this.bar.send({ type: 'show', menu: this, start });
	}

	close() {
		this.menu.close();
	}

	readonly #attach = {
		[createAttachmentKey()]: () => this.bar.add(this),
		[createAttachmentKey()]: this.#roving()
	};

	#roving() {
		return (element: HTMLElement) =>
			this.bar.roving.item(() => ({
				disabled: this.disabled,
				// Focus can be on a trigger while a menu is open, after a drag off the trigger.
				onmove: () => {
					if (this.bar.state.name === 'open') this.bar.send({ type: 'beside', menu: this });
				}
			}))(element);
	}

	/** For a `<button>`. */
	readonly triggerProps = $derived.by(() => ({
		...this.menu.trigger.props,
		role: 'menuitem' as const,
		'aria-disabled': this.disabled || undefined,
		'data-disabled': this.disabled ? '' : undefined,
		onclick: this.#onclick,
		onkeydown: this.#onkeydown,
		onpointerenter: this.#onpointerenter,
		...this.#attach
	}));

	#onclick = (event: MouseEvent) => {
		if (event.defaultPrevented) return;
		// A click without a pointer comes from the keyboard or a screen reader.
		this.bar.send({ type: 'press', menu: this, by: event.detail === 0 ? 'keyboard' : 'pointer' });
	};

	#onkeydown = (event: KeyboardEvent) => {
		// A held Enter would open and close the menu again and again.
		if (event.key === 'Enter' && event.repeat) event.preventDefault();
		if (event.defaultPrevented || (event.key !== 'ArrowDown' && event.key !== 'ArrowUp')) return;
		event.preventDefault();
		this.show(event.key === 'ArrowDown' ? 'first' : 'last');
	};

	#onpointerenter = (event: PointerEvent) => {
		if (event.pointerType !== 'touch') this.bar.send({ type: 'hover', menu: this });
	};
}

const [getMenubar, setMenubar] = createContext<Menubar>();
const [getMenubarMenu, setMenubarMenu] = createContext<MenubarMenu>();
export { getMenubar, getMenubarMenu };

/* Call these while a component initialises. They find each other through context. */

export const createMenubar = (options: () => MenubarOptions): Menubar =>
	setMenubar(new Menubar(options));

/** Makes a menu of the bar around the calling component. Items below it come from `menu`. */
export const createMenubarMenu = (options: () => MenubarMenuOptions): MenubarMenu =>
	setMenubarMenu(new MenubarMenu(getMenubar(), options));
