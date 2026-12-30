import { tick, untrack } from 'svelte';
import type { Attachment } from 'svelte/attachments';
import { on } from 'svelte/events';
import { List } from '../list/list.svelte.js';
import {
	chooseMany,
	chooseOne,
	listItemsOf,
	type ChooseAgain,
	type ListEnds,
	type ListEntries,
	type ListItem,
	type ListMove
} from '../list/rules.js';
import { nameOf } from '../select/select.svelte.js';
import { usePopover } from '../popover/popover.svelte.js';
import {
	activeAfterTyping,
	enterDoes,
	fieldText,
	labelContains,
	matchingEntries,
	nextCombobox,
	type ComboboxChoices,
	type ComboboxField,
	type ComboboxFilter,
	type ComboboxHighlight,
	type ComboboxSignal,
	type ComboboxState,
	type ValueChange
} from './rules.js';

/** A form sends the value as text, so it is limited to what text can stand for. */
export type ComboboxItem<Value extends string | number = string | number> = ListItem<Value>;

type SharedOptions<Item extends ComboboxItem> = {
	/** Unique on the page, and the same on the server. Use `$props.id()`. */
	readonly id: string;
	readonly options: ListEntries<Item>;
	/** What the arrow keys do at the ends. */
	readonly ends: ListEnds;
	readonly highlight: ComboboxHighlight;
	readonly disabled?: boolean | undefined;
	/** By default the label has to contain the text. Use `() => true` if a server does the search. */
	readonly matches?: ComboboxFilter<Item> | undefined;
	/** Runs with the text to search for, and with '' when a search ends. */
	readonly onsearch?: ((query: string) => void) | undefined;
};

export type ComboboxOptions<Item extends ComboboxItem> = SharedOptions<Item> & {
	readonly value: Item['value'] | undefined;
	readonly onvaluechange: (value: Item['value'] | undefined) => void;
	/** What choosing the chosen option does. */
	readonly again: ChooseAgain;
} & (
		| { readonly field: 'value'; readonly emptied: ComboboxChoices['emptied'] }
		// Emptying a field that never showed the value says nothing about the value.
		| { readonly field: 'search'; readonly emptied?: never }
	);

export type MultiComboboxOptions<Item extends ComboboxItem> = SharedOptions<Item> & {
	readonly value: readonly Item['value'][];
	readonly onvaluechange: (value: Item['value'][]) => void;
	readonly afterChoose: ComboboxChoices['afterChoose'];
};

/** What differs between choosing one option and many. */
type Kind<Item extends ComboboxItem> = SharedOptions<Item> & {
	readonly multiple: boolean;
	readonly field: ComboboxField;
	readonly choices: ComboboxChoices;
	readonly chosen: readonly Item['value'][];
	readonly change: (change: ValueChange, item: Item | undefined) => void;
};

/**
 * A text field that searches a list of options. Create one with `createCombobox` or
 * `createMultiCombobox`, and show the list in a `Popover.Content of={combobox.popover}`.
 */
export class ComboboxHandle<Item extends ComboboxItem> {
	readonly #kind: () => Kind<Item>;
	readonly list: List<Item>;
	/**
	 * Whether it is open is known by the popover alone, because Escape, a click outside and other
	 * layers close it too. So the two cannot disagree.
	 */
	readonly popover = usePopover({
		outsideClick: 'close',
		focusOnOpen: 'stay',
		onclose: () => this.#search(undefined)
	});
	#query = $state.raw<string>();
	#input = $state.raw<HTMLInputElement>();
	/** Options chosen here, for when a search on a server no longer returns them. */
	readonly #seen = new Map<Item['value'], Item>();

	readonly #state: ComboboxState = $derived.by(() => {
		if (!this.popover.isOpen) return { name: 'closed' };
		if (this.#query === undefined) return { name: 'browsing' };
		return { name: 'searching', query: this.#query };
	});
	readonly #entries = $derived.by(() => {
		const { options, matches = labelContains } = this.#kind();
		return matchingEntries(options, this.#state, matches);
	});
	readonly #items = $derived(listItemsOf(this.#entries));

	constructor(kind: () => Kind<Item>) {
		this.#kind = kind;
		this.list = new List(() => {
			const { id, ends, multiple, chosen } = kind();
			return {
				id: `${id}-list`,
				items: this.#items,
				ends,
				focus: 'text',
				multiple,
				isChosen: (value) => chosen.includes(value)
			};
		});
		// An effect, because the options of a search on a server come later.
		$effect(() => {
			const state = this.#state;
			if (state.name !== 'searching' || this.list.active || this.#items.length === 0) return;
			if (activeAfterTyping(kind().highlight, state.query) === 'none') return;
			untrack(() => this.list.move('first'));
		});
	}

	get state(): ComboboxState {
		return this.#state;
	}

	/** The options to show. */
	get entries(): ListEntries<Item> {
		return this.#entries;
	}

	/** The chosen options, in the order they were chosen. */
	get chosen(): readonly { readonly value: Item['value']; readonly label: string }[] {
		const { options, chosen } = this.#kind();
		const items = new Map(listItemsOf(options).map((item) => [item.value, item]));
		return chosen.map(
			// An option that is not loaded yet has no label. Its value is better than looking empty.
			(value) => items.get(value) ?? this.#seen.get(value) ?? { value, label: String(value) }
		);
	}

	/** What the field shows. */
	get text(): string {
		return fieldText(this.#kind().field, this.#state, this.chosen[0]?.label ?? '');
	}

	/** Opens the list on the chosen option. Without one, `otherwise` says which becomes active. */
	open(otherwise?: ListMove) {
		if (!this.#send({ type: 'open' })) return;
		const { chosen, field } = this.#kind();
		// So that typing replaces the value instead of adding to it.
		if (field === 'value') this.#input?.select();
		this.list.deactivate();
		// The list scrolls to the active option, which takes one that is on the page.
		void tick().then(() => {
			if (this.#state.name !== 'browsing') return;
			const [first] = chosen;
			if (first !== undefined) this.list.activate(first);
			if (!this.list.active && otherwise) this.list.move(otherwise);
		});
	}

	close() {
		this.#send({ type: 'close' });
	}

	toggle() {
		if (this.popover.isOpen) this.close();
		else this.open();
	}

	choose(item: Item | undefined) {
		if (!item || item.disabled || !this.#send({ type: 'choose' }, item)) return;
		// If it stays open, the search is over and the option may be somewhere else in the list.
		if (this.popover.isOpen) this.list.activate(item.value);
	}

	/** Empties the value, and the search. */
	clear() {
		if (this.#send({ type: 'clear' })) this.list.deactivate();
		this.#input?.focus();
	}

	/** Returns whether the signal did anything. */
	#send(signal: ComboboxSignal, item?: Item): boolean {
		const { choices, change, disabled } = this.#kind();
		const step = disabled ? undefined : nextCombobox(choices, this.#state, signal);
		if (!step) return false;
		if (step.value === 'choose' && item) this.#seen.set(item.value, item);
		if (step.value) change(step.value, item);
		if (step.state.name === 'closed') this.popover.close();
		else {
			this.popover.open();
			this.#search(step.state.name === 'searching' ? step.state.query : undefined);
		}
		return true;
	}

	#search(query: string | undefined) {
		const before = this.#query ?? '';
		this.#query = query;
		if (before !== (query ?? '')) this.#kind().onsearch?.(query ?? '');
	}

	/** Attach to the text field. */
	readonly field: Attachment<HTMLInputElement> = (input) => {
		this.#input = input;
		// Resetting a form empties the field after this event, and Svelte would not know.
		const offReset = on(input.ownerDocument, 'reset', (event) => {
			if (event.target === input.form) setTimeout(() => (input.value = this.text));
		});
		return () => {
			offReset();
			this.#input = undefined;
		};
	};

	/** For the text field. Spread these after your own, and attach `field` to it. */
	get inputAttributes() {
		const isOpen = this.popover.isOpen;
		return {
			role: 'combobox',
			value: this.text,
			// The browser would cover the list with what was typed before.
			autocomplete: 'off',
			autocapitalize: 'none',
			spellcheck: false,
			'aria-autocomplete': 'list',
			'aria-haspopup': 'listbox',
			'aria-expanded': isOpen,
			'aria-controls': isOpen ? this.list.listAttributes.id : undefined,
			'aria-activedescendant': isOpen
				? this.list.focusAttributes['aria-activedescendant']
				: undefined,
			oninput: this.#oninput,
			onmousedown: this.#onmousedown,
			onclick: this.#onclick,
			onkeydown: this.#onkeydown
		} as const;
	}

	readonly #oninput = (event: Event & { currentTarget: HTMLInputElement }) => {
		const text = event.currentTarget.value;
		if (!this.#send({ type: 'type', text })) return;
		this.list.deactivate();
	};

	/**
	 * After a press on text that is selected already, Chromium puts the caret there once the click is
	 * over, which would undo the selection made on opening. So nothing is selected when it starts.
	 */
	readonly #onmousedown = ({ currentTarget: input }: MouseEvent & { currentTarget: HTMLInputElement }) => {
		if (this.#state.name === 'closed') input.setSelectionRange(input.value.length, input.value.length);
	};

	readonly #onclick = () => this.open();

	readonly #onkeydown = (event: KeyboardEvent) => {
		// While text is composed, keys belong to the input method. Safari only tells with code 229.
		if (event.defaultPrevented || event.isComposing || event.keyCode === 229) return;
		const { key } = event;
		if (event.altKey && (key === 'ArrowDown' || key === 'ArrowUp')) {
			event.preventDefault();
			if (key === 'ArrowDown') this.open();
			else this.close();
			return;
		}
		if (this.#state.name === 'closed') {
			if (this.openOnArrow(event)) return;
		} else if (this.list.onkeydown(event)) return;

		if (key === 'Enter') {
			const does = enterDoes(this.#state, this.list.active !== undefined);
			if (does !== 'browser') event.preventDefault();
			// Holding the key would choose and unchoose over and over.
			if (does === 'choose' && !event.repeat) this.choose(this.list.active);
		} else if (key === 'Backspace' && this.text === '' && !event.repeat) {
			this.#send({ type: 'backspace' });
		}
	};

	/** The arrow keys on a closed combobox. Returns whether it was one. */
	openOnArrow = (event: KeyboardEvent): boolean => {
		const { key, ctrlKey, metaKey, shiftKey } = event;
		if (ctrlKey || metaKey || shiftKey || (key !== 'ArrowDown' && key !== 'ArrowUp')) return false;
		event.preventDefault();
		this.open(key === 'ArrowDown' ? 'first' : 'last');
		return true;
	};

	/**
	 * For the elements that together are the combobox: the one around the field, and the popover.
	 * It closes when focus goes to an element in neither. Switching windows does not close it.
	 */
	readonly onfocusout = (event: FocusEvent) => {
		const to = event.relatedTarget;
		if (to instanceof Node && !this.popover.current?.contains(to)) this.close();
	};

	/** For the element that holds the options. */
	get listAttributes() {
		// A browser may let Tab stop at anything that scrolls, but the keys are handled in the field.
		return {
			...this.list.listAttributes,
			tabindex: -1,
			'aria-label': nameOf(this.#input),
			// Inside a <label>, the browser would pass the click on to the field and open it again.
			onclick: (event: MouseEvent) => event.preventDefault()
		} as const;
	}

	/** For the element of one option. */
	itemAttributes(item: Item) {
		return { ...this.list.itemAttributes(item), onclick: () => this.choose(item) } as const;
	}
}

/** One option can be chosen. Call it while a component initialises, below a `Dialog.Provider`. */
export function createCombobox<Item extends ComboboxItem>(options: () => ComboboxOptions<Item>) {
	return new ComboboxHandle<Item>(() => {
		const { field, emptied = 'keep', value, onvaluechange, again, ...shared } = options();
		return {
			...shared,
			multiple: false,
			field,
			choices: { afterChoose: 'close', emptied, backspace: 'keep' },
			chosen: value === undefined ? [] : [value],
			change: (change, item) => {
				if (change === 'choose' && item) onvaluechange(chooseOne(value, item.value, again));
				else if (value !== undefined) onvaluechange(undefined);
			}
		};
	});
}

/** Many options can be chosen. Call it while a component initialises, below a `Dialog.Provider`. */
export function createMultiCombobox<Item extends ComboboxItem>(options: () => MultiComboboxOptions<Item>) {
	return new ComboboxHandle<Item>(() => {
		const { value, onvaluechange, afterChoose, ...shared } = options();
		return {
			...shared,
			multiple: true,
			field: 'search',
			choices: { afterChoose, emptied: 'keep', backspace: 'removelast' },
			chosen: value,
			change: (change, item) => {
				if (change === 'choose' && item) onvaluechange(chooseMany(value, item.value));
				else if (value.length > 0) onvaluechange(change === 'removelast' ? value.slice(0, -1) : []);
			}
		};
	});
}
