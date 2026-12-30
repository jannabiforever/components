import { untrack } from 'svelte';
import type { Attachment } from 'svelte/attachments';
import { List } from '../list/list.svelte.js';
import {
	chooseMany,
	chooseOne,
	listItemsOf,
	type ListEnds,
	type ListEntries,
	type ListGroup,
	type ListItem,
	type ListItemOf
} from '../list/rules.js';
import {
	selectKeys,
	selectRules,
	type SelectKind,
	type SelectRules,
	type SelectSignals,
	type SelectState
} from './rules.js';

/** A form sends the value as text, so it is limited to what text can stand for. */
export type SelectItem<Value extends string | number = string | number> = ListItem<Value>;

export type SelectEntry = SelectItem | ListGroup<SelectItem>;

/** The option type of a select whose options and groups are `Entry`. */
export type SelectItemOf<Entry extends SelectEntry> = ListItemOf<Entry, SelectItem>;

/** Turns options typed by their entries into options typed by their items. */
export function selectEntries<Entry extends SelectEntry>(
	options: readonly Entry[]
): ListEntries<SelectItemOf<Entry>> {
	// Every entry is an option or a group of them, which TypeScript cannot follow while `Entry` is open.
	return options as readonly SelectEntry[] as ListEntries<SelectItemOf<Entry>>;
}

type CommonOptions<Item extends SelectItem> = {
	/** Unique on the page, for example from `$props.id()`. The list and its options get ids from it. */
	readonly id: string;
	readonly options: ListEntries<Item>;
	readonly ends: ListEnds;
	readonly disabled?: boolean | undefined;
};

export type SelectOptions<Item extends SelectItem> = CommonOptions<Item> & {
	readonly value: Item['value'] | undefined;
	/** Only runs when the value is different. */
	readonly onvaluechange: (value: Item['value']) => void;
};

export type MultiSelectOptions<Item extends SelectItem> = CommonOptions<Item> & {
	readonly value: readonly Item['value'][];
	readonly onvaluechange: (value: Item['value'][]) => void;
};

/**
 * A button that opens a list to choose one option from.
 *
 * ```svelte
 * <button {...select.triggerAttributes} {@attach select.trigger}>{select.chosen[0]?.label}</button>
 * <div {...select.listAttributes} {@attach select.popup}>
 * 	{#each options as item (item.value)}
 * 		<div {...select.itemAttributes(item)}>{item.label}</div>
 * 	{/each}
 * </div>
 * ```
 */
export function createSelect<Item extends SelectItem>(
	options: () => SelectOptions<Item>
): Select<Item> {
	return new Select<Item>('one', () => {
		const { value, onvaluechange, ...common } = options();
		return {
			...common,
			value: value === undefined ? [] : [value],
			choose(item) {
				const next = chooseOne(value, item.value, 'keep');
				if (next !== value) onvaluechange(next);
			}
		};
	});
}

/** The same with any number of options chosen. The list stays open while choosing. */
export function createMultiSelect<Item extends SelectItem>(
	options: () => MultiSelectOptions<Item>
): Select<Item> {
	return new Select<Item>('many', () => {
		const { value, onvaluechange, ...common } = options();
		return { ...common, value, choose: (item) => onvaluechange(chooseMany(value, item.value)) };
	});
}

type InnerOptions<Item extends SelectItem> = CommonOptions<Item> & {
	readonly value: readonly Item['value'][];
	readonly choose: (item: Item) => void;
};

/** Made by `createSelect` and `createMultiSelect`. */
class Select<Item extends SelectItem> {
	readonly #kind: SelectKind;
	readonly #options: () => InnerOptions<Item>;
	readonly #items = $derived.by(() => listItemsOf(this.#options().options));
	/** On its own, so that a new value does not run the attachments again. */
	readonly #disabled = $derived.by(() => Boolean(this.#options().disabled));
	readonly #list: List<Item>;
	#state = $state.raw<SelectState>('closed');
	#trigger = $state.raw<HTMLElement>();

	constructor(kind: SelectKind, options: () => InnerOptions<Item>) {
		this.#kind = kind;
		this.#options = options;
		this.#list = new List<Item>(() => ({
			id: `${options().id}-list`,
			items: this.#items,
			ends: options().ends,
			focus: 'list',
			multiple: kind === 'many',
			isChosen: (value) => options().value.includes(value)
		}));
	}

	get isOpen(): boolean {
		return this.#state === 'open';
	}

	/** The chosen options, in the order of the list. A value without an option is left out. */
	get chosen(): Item[] {
		const { value } = this.#options();
		return this.#items.filter((item) => value.includes(item.value));
	}

	/** `signal` is one that `state` knows, so a signal for the other state does not compile. */
	#send<State extends SelectState>(state: State, signal: SelectSignals[State]): void {
		if (this.#state !== state) return;
		const rules: SelectRules = selectRules[this.#kind];
		const { to, active, choose } = rules[state][signal];
		const item = this.#list.active;

		this.#state = to;
		if (signal !== 'move' && signal !== 'letter') this.#list.endSearch();
		if (active === 'none') this.#list.deactivate();
		else if (active === 'chosen') this.#activateChosen();
		else if (active !== 'list') this.#list.move(active);
		// Last, so that the state is final if this throws or disables the select.
		if (choose && item) this.#options().choose(item);
	}

	#activateChosen(): void {
		this.#list.deactivate();
		const chosen = this.chosen.find((item) => !item.disabled);
		if (chosen) this.#list.activate(chosen.value);
		else this.#list.move('first');
	}

	#onkeydown(event: KeyboardEvent): void {
		if (event.defaultPrevented || this.#disabled) return;
		const state = this.#state;

		// The list goes first, because Space can be a letter.
		if (state === 'open' || isLetter(event)) {
			if (state === 'closed') this.#searchFromChosen();
			if (this.#list.onkeydown(event)) {
				if (state === 'closed') this.#send('closed', 'letter');
				else this.#send('open', isLetter(event) ? 'letter' : 'move');
				return;
			}
		}
		if (event.isComposing || event.ctrlKey || event.metaKey || event.shiftKey) return;

		const key = event.altKey ? `Alt+${event.key}` : event.key;
		const keys = selectKeys[state];
		if (!Object.hasOwn(keys, key)) return;
		event.preventDefault();
		// Holding Enter would open and choose in turns.
		if (event.repeat) return;
		if (state === 'open') this.#send(state, selectKeys.open[key as keyof typeof selectKeys.open]);
		else this.#send(state, selectKeys.closed[key as keyof typeof selectKeys.closed]);
	}

	#searchFromChosen(): void {
		const chosen = this.chosen[0];
		this.#list.deactivate();
		if (chosen) this.#list.activate(chosen.value);
	}

	/** For the button. It keeps focus the whole time. */
	get triggerAttributes() {
		return {
			role: 'combobox',
			'aria-haspopup': 'listbox',
			'aria-expanded': this.isOpen,
			'aria-controls': this.#list.listAttributes.id,
			...(this.isOpen ? this.#list.focusAttributes : {}),
			disabled: this.#disabled,
			onclick: () => {
				// Safari does not focus a button that is clicked, and the keys come in through focus.
				this.#trigger?.focus();
				if (this.isOpen) this.#send('open', 'close');
				else this.#send('closed', 'open');
			},
			onkeydown: (event: KeyboardEvent) => this.#onkeydown(event),
			onkeyup: (event: KeyboardEvent) => {
				// Space was handled on the way down, but Firefox still clicks on the way up.
				if (event.key === ' ') event.preventDefault();
			},
			onblur: () => this.#send('open', 'leave')
		} as const;
	}

	/** Attach to the button. */
	readonly trigger: Attachment<HTMLElement> = (element) => {
		this.#trigger = element;
		// Not every browser sends a blur when a focused button is disabled or removed.
		if (this.#disabled) untrack(() => this.#send('open', 'leave'));
		return () => {
			this.#trigger = undefined;
			this.#send('open', 'leave');
		};
	};

	/** For the element that holds the options. It scrolls, and is shown above everything else. */
	get listAttributes() {
		return {
			...this.#list.listAttributes,
			// `auto` would close other popovers, and would decide by itself when this one closes.
			popover: 'manual',
			// Inside a <label>, the browser would pass the click on to the button.
			onclick: (event: MouseEvent) => event.preventDefault(),
			'aria-label': this.isOpen ? nameOf(this.#trigger) : undefined
		} as const;
	}

	/** Attach to the element that holds the options. */
	readonly popup: Attachment<HTMLElement> = (element) => {
		const trigger = this.#trigger;
		if (!this.isOpen || !trigger) return;
		element.showPopover({ source: trigger });

		// A press elsewhere does not always move focus: not on iOS, and not on a scrollbar.
		const document = element.ownerDocument;
		const onpointerdown = (event: PointerEvent) => {
			const path = event.composedPath();
			if (!path.includes(element) && !path.includes(trigger)) this.#send('open', 'leave');
		};
		document.addEventListener('pointerdown', onpointerdown, true);
		return () => {
			document.removeEventListener('pointerdown', onpointerdown, true);
			element.hidePopover();
		};
	};

	/** Attach to the same element, after `popup`, to keep the active option in view. */
	get keepInView(): Attachment<HTMLElement> {
		return this.#list.keepInView;
	}

	/** For the element of one option. */
	itemAttributes(item: Item) {
		return {
			...this.#list.itemAttributes(item),
			onclick: () => {
				if (item.disabled) return;
				this.#list.activate(item.value);
				this.#send('open', 'choose');
			}
		} as const;
	}
}

export type { Select };

function isLetter(event: KeyboardEvent) {
	return [...event.key].length === 1;
}

/** The list is named like the element that opens it. */
export function nameOf(element: HTMLElement | undefined): string | undefined {
	if (!element) return undefined;
	const root = element.ownerDocument;
	const labelled = element.getAttribute('aria-labelledby')?.split(/\s+/) ?? [];
	const labels = labelled.length
		? labelled.map((id) => root.getElementById(id))
		: element instanceof HTMLButtonElement || element instanceof HTMLInputElement
			? [...(element.labels ?? [])]
			: [];
	const text = labels.map((label) => label?.textContent?.trim()).join(' ').trim();
	return text || element.getAttribute('aria-label') || undefined;
}
