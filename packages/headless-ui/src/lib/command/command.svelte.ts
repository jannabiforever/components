import { tick, untrack } from 'svelte';
import type { Attachment } from 'svelte/attachments';
import { List } from '../list/list.svelte.js';
import { listItemsOf, type ListEdge, type ListEntries } from '../list/rules.js';
import {
	commandEnter,
	commandStatus,
	findCommands,
	matchCommand,
	type CommandItem,
	type CommandMatcher,
	type CommandStatus
} from './rules.js';

export type CommandOptions<Item extends CommandItem> = {
	/** Unique on the page, and the same on the server. Use `$props.id()`. */
	readonly id: string;
	readonly commands: ListEntries<Item>;
	/** The text in the field. */
	readonly query: string;
	readonly onquery: (query: string) => void;
	readonly onchoose: (command: Item) => void;
	/** What the arrow keys do at the ends. */
	readonly edge: ListEdge;
	/** By default `matchCommand`. Use `() => 'start'` if a server does the search. */
	readonly matcher?: CommandMatcher<Item> | undefined;
	/** More commands are on their way. */
	readonly loading?: boolean | undefined;
};

/** A text field with a list of commands that is always there. Create it with `createCommand`. */
export class CommandHandle<Item extends CommandItem> {
	readonly #options: () => CommandOptions<Item>;
	readonly #list: List<Item>;
	#scroller: HTMLElement | undefined;
	readonly #entries = $derived.by(() => {
		const { commands, query, matcher = matchCommand } = this.#options();
		return findCommands(commands, query, matcher);
	});
	readonly #items = $derived(listItemsOf(this.#entries));

	constructor(options: () => CommandOptions<Item>) {
		this.#options = options;
		this.#list = new List(() => ({
			id: `${options().id}-list`,
			items: this.#items,
			edge: options().edge,
			focus: 'text',
			multiple: false,
			isChosen: () => false
		}));
		// Effects, because the app can change the text and the commands too.
		const query = $derived(options().query);
		$effect(() => {
			void query;
			untrack(() => {
				this.#list.deactivate();
				this.#list.move('first');
				this.#scroller?.scrollTo({ top: 0 });
			});
		});
		$effect(() => {
			if (!this.#list.active && this.#items.length > 0) untrack(() => this.#list.move('first'));
		});
	}

	/** The commands to show, best match first. */
	get entries(): ListEntries<Item> {
		return this.#entries;
	}

	/** The command that Enter chooses. */
	get active(): Item | undefined {
		return this.#list.active;
	}

	get status(): CommandStatus {
		return commandStatus(this.#items.length, this.#options().loading ?? false);
	}

	choose(command: Item | undefined): void {
		if (command && !command.disabled) this.#options().onchoose(command);
	}

	/** For the text field. Spread these after your own. */
	get inputAttributes() {
		return {
			role: 'combobox',
			value: this.#options().query,
			// The browser would cover the list with what was typed before.
			autocomplete: 'off',
			autocapitalize: 'none',
			spellcheck: false,
			'aria-autocomplete': 'list',
			'aria-haspopup': 'listbox',
			'aria-expanded': true,
			'aria-controls': this.#list.listAttributes.id,
			...this.#list.focusAttributes,
			oninput: this.#oninput,
			onkeydown: this.#onkeydown
		} as const;
	}

	readonly #oninput = (event: Event & { currentTarget: HTMLInputElement }) =>
		this.#options().onquery(event.currentTarget.value);

	readonly #onkeydown = (event: KeyboardEvent) => {
		// While text is composed, keys belong to the input method. Safari only tells with code 229.
		if (event.defaultPrevented || event.isComposing || event.keyCode === 229) return;
		if (this.#list.onkeydown(event)) {
			// The list only scrolls to the command, which would leave the heading above it hidden.
			if (this.#list.activeIndex === 0) void tick().then(() => this.#scroller?.scrollTo({ top: 0 }));
		} else if (event.key === 'Enter') {
			event.preventDefault();
			const { active } = this.#list;
			if (commandEnter(active !== undefined, event.repeat) === 'choose') this.choose(active);
		}
	};

	/** For the element that holds the commands. Give it a name with `aria-label`. */
	get listAttributes() {
		return {
			...this.#list.listAttributes,
			// A browser may let Tab stop at anything that scrolls, but the keys are handled in the field.
			tabindex: -1,
			'aria-busy': this.#options().loading ? true : undefined
		} as const;
	}

	/** Attach to the element that scrolls, to keep the active command in view. */
	readonly scroller: Attachment<HTMLElement> = (element) => {
		this.#scroller = element;
		return this.#list.keepInView(element);
	};

	/** For the element of one command. */
	itemAttributes(command: Item) {
		const attributes = this.#list.itemAttributes(command);
		return {
			...attributes,
			// Nothing stays chosen here, so what is selected is what Enter would run.
			'aria-selected': attributes['data-active'] !== undefined,
			onclick: () => this.choose(command)
		} as const;
	}
}

/** Call it while a component initialises. */
export function createCommand<Item extends CommandItem>(options: () => CommandOptions<Item>) {
	return new CommandHandle<Item>(options);
}
