/**
 * What a command menu shows and what its keys do. Everything here is a pure function or a table, and
 * `rules/command.md` is written by running it. Moving between commands is in the list rules.
 */
import {
	isListGroup,
	type ListEntries,
	type ListGroup,
	type ListItem,
	type ListItemOf
} from '../list/rules.js';
import { lettersOf } from '../list/typeahead.js';

/** One command. Add your own fields: they stay typed wherever the command comes back. */
export type CommandItem<Value extends string | number = string | number> = ListItem<Value> & {
	/** Other words that find it. They are never shown. */
	readonly keywords?: readonly string[] | undefined;
};

/** A command or a group of them, as an app writes it. */
export type CommandEntry = CommandItem | ListGroup<CommandItem>;

/** The command type inside a list of entries, with your own fields. */
export type CommandItemOf<Entry extends CommandEntry> = ListItemOf<Entry, CommandItem>;

/** Turns commands typed by their entries into commands typed by their items. */
export function commandEntries<Entry extends CommandEntry>(
	commands: readonly Entry[]
): ListEntries<CommandItemOf<Entry>> {
	// Every entry is a command or a group of them, which TypeScript cannot follow while `Entry` is open.
	return commands as readonly CommandEntry[] as ListEntries<CommandItemOf<Entry>>;
}

/** Where the text was found, from the best place to the worst. Better ones are shown first. */
export const commandMatches = ['start', 'word', 'inside', 'keyword'] as const;

export type CommandMatch =
	/** The label starts with the text. */
	| 'start'
	/** Words of the label start with it. */
	| 'word'
	/** It is somewhere in the label. */
	| 'inside'
	/** Only a keyword has it. */
	| 'keyword'
	/** Nowhere, so the command is not shown. */
	| 'none';

export type CommandMatcher<Item extends ListItem> = (item: Item, query: string) => CommandMatch;

/**
 * Every word of the text has to be found, in any order, and the worst place counts. Case and accents
 * do not matter, and a Korean syllable matches while it is still being typed: `하` finds 한국.
 */
export function matchCommand(item: CommandItem, query: string): CommandMatch {
	const label = lettersOf(item.label);
	if (label.startsWith(lettersOf(query.trim()))) return 'start';
	const labelWords = wordsOf(item.label);
	const keywords = (item.keywords ?? []).map(lettersOf);
	const places = query
		.trim()
		.split(/\s+/)
		.map(lettersOf)
		.map((typed): CommandMatch => {
			if (labelWords.some((word) => word.startsWith(typed))) return 'word';
			if (label.includes(typed)) return 'inside';
			return keywords.some((keyword) => keyword.includes(typed)) ? 'keyword' : 'none';
		});
	return places.reduce((worst, place) => (rankOf(place) > rankOf(worst) ? place : worst));
}

function wordsOf(text: string): string[] {
	return text.split(/[^\p{L}\p{M}\p{N}]+/u).map(lettersOf);
}

function rankOf(match: CommandMatch): number {
	return match === 'none' ? commandMatches.length : commandMatches.indexOf(match);
}

/**
 * The commands to show, best match first. A group stays together and goes where its best command
 * would. Equal matches keep the order they were given in, and so does everything without a search.
 */
export function findCommands<Item extends ListItem>(
	entries: ListEntries<Item>,
	query: string,
	matcher: CommandMatcher<Item>
): ListEntries<Item> {
	if (query.trim() === '') return entries;
	const ranked = (item: Item) => ({ entry: item, rank: rankOf(matcher(item, query)) });
	return best(
		entries.map((entry): Ranked<Item | ListGroup<Item>> => {
			if (!isListGroup(entry)) return ranked(entry);
			const found = best(entry.items.map(ranked));
			const [first] = found;
			return {
				entry: { ...entry, items: found.map((one) => one.entry) },
				rank: first?.rank ?? rankOf('none')
			};
		})
	).map(({ entry }) => entry);
}

type Ranked<Entry> = { readonly entry: Entry; readonly rank: number };

function best<Entry>(ranked: readonly Ranked<Entry>[]): Ranked<Entry>[] {
	return ranked
		.filter(({ rank }) => rank < rankOf('none'))
		.toSorted((one, other) => one.rank - other.rank);
}

/** What the menu has to say. Commands that are there already stay usable while more are loading. */
export type CommandStatus = 'ready' | 'loading' | 'empty';

export function commandStatus(shown: number, isLoading: boolean): CommandStatus {
	if (isLoading) return 'loading';
	return shown === 0 ? 'empty' : 'ready';
}

/** What Enter does. Never left to the browser, which would submit a form around the menu. */
export function commandEnter(hasActive: boolean, isRepeat: boolean): 'choose' | 'nothing' {
	return hasActive && !isRepeat ? 'choose' : 'nothing';
}
