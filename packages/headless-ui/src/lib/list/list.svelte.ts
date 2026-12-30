import type { Attachment } from 'svelte/attachments';
import {
	listKeys,
	moveInList,
	type ListEdge,
	type ListFocus,
	type ListItem,
	type ListMove
} from './rules.js';
import { findByTypeahead, isTyping, noTypeahead, typeLetter } from './typeahead.js';

export type ListOptions<Item extends ListItem> = {
	/** Unique on the page. Options get ids made from it. */
	readonly id: string;
	/** The options being shown. A search passes fewer. */
	readonly items: readonly Item[];
	readonly edge: ListEdge;
	readonly focus: ListFocus;
	/** Many can be chosen. Only tells assistive technology. */
	readonly multiple: boolean;
	readonly isChosen: (value: Item['value']) => boolean;
};

/**
 * The active option of a list, for anything that offers options: Select, Combobox, Command.
 *
 * Focus stays on one element, `aria-activedescendant` names the active option, and what choosing
 * does is left to the caller.
 */
export class List<Item extends ListItem> {
	readonly #options: () => ListOptions<Item>;
	/** Kept by value, so that the same option stays active when a search changes the list. */
	#active = $state.raw<{ readonly value: Item['value']; readonly scroll: boolean }>();
	#typeahead = noTypeahead;
	// Every option asks for these, so they are worked out once for all of them.
	readonly #indexes = $derived(new Map(this.items.map((item, index) => [item.value, index])));
	readonly #activeIndex = $derived.by(() => {
		const index = this.#active ? this.#indexOf(this.#active.value) : -1;
		return this.items[index]?.disabled ? -1 : index;
	});

	constructor(options: () => ListOptions<Item>) {
		this.#options = options;
	}

	get items(): readonly Item[] {
		return this.#options().items;
	}

	/** -1 if there is none, or if it is no longer in the list. */
	get activeIndex(): number {
		return this.#activeIndex;
	}

	get active(): Item | undefined {
		return this.items[this.activeIndex];
	}

	/** Makes an option active and scrolls to it. One that is disabled or missing changes nothing. */
	activate(value: Item['value']): void {
		this.#activateIndex(this.#indexOf(value));
	}

	#indexOf(value: Item['value']): number {
		return this.#indexes.get(value) ?? -1;
	}

	deactivate(): void {
		this.#active = undefined;
	}

	/** The next letter starts a new search, however soon it comes. */
	endSearch(): void {
		this.#typeahead = noTypeahead;
	}

	move(move: ListMove): void {
		this.#activateIndex(moveInList(this.items, this.activeIndex, move, this.#options().edge));
	}

	/**
	 * Handles the keys that move or search, and calls `preventDefault()` on those. Returns whether it
	 * did, so check your own keys only after `false`: Space is a letter in the middle of a search.
	 */
	onkeydown(event: KeyboardEvent): boolean {
		if (event.defaultPrevented || isComposing(event)) return false;
		const { focus } = this.#options();
		const move = hasModifier(event) || event.shiftKey ? undefined : moveOf(event.key, focus);
		if (move) this.move(move);
		else if (focus !== 'list' || !this.#type(event)) return false;
		event.preventDefault();
		return true;
	}

	/** Whether the key was a letter. The active option stays if nothing starts with it. */
	#type(event: KeyboardEvent): boolean {
		if ([...event.key].length !== 1 || hasModifier(event)) return false;
		if (event.key === ' ' && !isTyping(this.#typeahead, event.timeStamp)) return false;
		this.#typeahead = typeLetter(this.#typeahead, event.key, event.timeStamp);
		this.#activateIndex(findByTypeahead(this.items, this.activeIndex, this.#typeahead.query));
		return true;
	}

	#activateIndex(index: number, scroll = true): void {
		const item = this.items[index];
		if (item && !item.disabled) this.#active = { value: item.value, scroll };
	}

	/** For the element that holds the options. Give it a name with `aria-label` or `aria-labelledby`. */
	get listAttributes() {
		const { id, multiple } = this.#options();
		return {
			id,
			role: 'listbox',
			'aria-multiselectable': multiple ? true : undefined,
			// Pressing an option must not take focus from the element that handles the keys.
			onpointerdown: preventFocus,
			onmousedown: preventFocus
		} as const;
	}

	/** For the element that has focus. */
	get focusAttributes() {
		const { id } = this.#options();
		const index = this.activeIndex;
		return { 'aria-activedescendant': index === -1 ? undefined : optionId(id, index) } as const;
	}

	/** For the element of one option. */
	itemAttributes(item: Item) {
		const { id, isChosen } = this.#options();
		const index = this.#indexOf(item.value);
		return {
			id: optionId(id, index),
			role: 'option',
			'aria-selected': isChosen(item.value),
			'aria-disabled': item.disabled ? true : undefined,
			'data-active': index === this.activeIndex ? '' : undefined,
			onpointermove: (event: PointerEvent) => {
				if (event.pointerType !== 'touch' && didMove(event)) this.#activateIndex(index, false);
			}
		} as const;
	}

	/** Attach to the element that scrolls, to keep the active option in view. */
	readonly keepInView: Attachment<HTMLElement> = (element) => {
		const active = this.#active;
		// Under a pointer it is in view already, and scrolling would move it away.
		if (!active?.scroll || this.activeIndex === -1) return;
		const id = optionId(this.#options().id, this.activeIndex);
		const option = element.ownerDocument.getElementById(id);
		if (option) scrollInside(element, option);
	};
}

function optionId(listId: string, index: number) {
	return `${listId}-${index}`;
}

function moveOf(key: string, focus: ListFocus): ListMove | undefined {
	const keys: Readonly<Record<string, ListMove>> = listKeys[focus];
	return Object.hasOwn(keys, key) ? keys[key] : undefined;
}

/** AltGr types letters on many keyboards, and Windows reports it as Control and Alt. */
function hasModifier(event: KeyboardEvent) {
	if (event.getModifierState('AltGraph')) return false;
	return event.ctrlKey || event.metaKey || event.altKey;
}

/**
 * While text is being composed, arrows and Enter belong to the input method. Safari ends the
 * composition before it sends the key, and then only the old key code 229 tells.
 */
function isComposing(event: KeyboardEvent) {
	return event.isComposing || event.keyCode === 229;
}

/** When the list scrolls under a still pointer, WebKit reports a move by 0 pixels. */
function didMove(event: PointerEvent) {
	return event.movementX !== 0 || event.movementY !== 0;
}

function preventFocus(event: Event) {
	// Touch still scrolls and clicks: only the focus change is stopped.
	event.preventDefault();
}

/** `scrollIntoView` would scroll the page as well. */
function scrollInside(container: HTMLElement, option: HTMLElement) {
	const outer = container.getBoundingClientRect();
	const inner = option.getBoundingClientRect();
	const top = outer.top + container.clientTop;
	const bottom = top + container.clientHeight;
	if (inner.top < top) container.scrollTop -= top - inner.top;
	else if (inner.bottom > bottom) container.scrollTop += inner.bottom - bottom;
}
