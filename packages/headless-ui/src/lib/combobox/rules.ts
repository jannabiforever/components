/**
 * What a combobox does on each signal. Everything here is a pure function, and
 * `rules/combobox.md` is written by running it. Moving between options is in the list rules.
 */
import { isListGroup, type ListEntries, type ListGroup, type ListItem } from '../list/rules.js';
import { lettersOf } from '../list/typeahead.js';

export type ComboboxState =
	| { readonly name: 'closed' }
	/** Open, and nothing was typed since. Every option is shown. */
	| { readonly name: 'browsing' }
	/** Open, and only the options that match are shown. */
	| { readonly name: 'searching'; readonly query: string };

export type ComboboxStateName = ComboboxState['name'];

export type ComboboxSignal =
	/** A press on the field or its arrow, or an arrow key. */
	| { readonly type: 'open' }
	/** The user changed the text. */
	| { readonly type: 'type'; readonly text: string }
	| { readonly type: 'choose' }
	/** The clear button. */
	| { readonly type: 'clear' }
	/** Backspace with nothing left to delete. */
	| { readonly type: 'backspace' }
	/** Escape, a click outside, focus moving away, the arrow again, or the app. */
	| { readonly type: 'close' };

export type ComboboxSignalType = ComboboxSignal['type'];

/** What happens to the value. */
export type ValueChange = 'choose' | 'clear' | 'removelast';

export type ComboboxChoices = {
	/** Whether choosing an option closes the list. */
	readonly afterChoose: 'close' | 'stay';
	/** Whether deleting all the text also clears the value. */
	readonly emptied: 'clear' | 'keep';
	/** Whether Backspace in an empty field removes the last chosen option. */
	readonly backspace: 'removelast' | 'keep';
};

export type ComboboxStep = {
	readonly state: ComboboxState;
	readonly value?: ValueChange;
};

/** `undefined` if the signal does nothing in this state. */
export function nextCombobox(
	choices: ComboboxChoices,
	state: ComboboxState,
	signal: ComboboxSignal
): ComboboxStep | undefined {
	const isOpen = state.name !== 'closed';
	switch (signal.type) {
		case 'open':
			return isOpen ? undefined : { state: { name: 'browsing' } };
		case 'type': {
			const searching: ComboboxState = { name: 'searching', query: signal.text };
			if (signal.text !== '' || choices.emptied === 'keep') return { state: searching };
			return { state: searching, value: 'clear' };
		}
		case 'choose':
			if (!isOpen) return undefined;
			return {
				state: { name: choices.afterChoose === 'close' ? 'closed' : 'browsing' },
				value: 'choose'
			};
		case 'clear':
			// What was typed goes too, or the field would still not be empty.
			return { state: isOpen ? { name: 'browsing' } : state, value: 'clear' };
		case 'backspace':
			return choices.backspace === 'removelast' ? { state, value: 'removelast' } : undefined;
		case 'close':
			return isOpen ? { state: { name: 'closed' } } : undefined;
	}
}

/**
 * - `value`: the field shows the label of the chosen option
 * - `search`: the field is only for searching, and the value is shown elsewhere
 */
export type ComboboxField = 'value' | 'search';

/**
 * What the field shows. It is worked out from the state and never stored, so text that was typed
 * but not chosen cannot stay behind and look like the value.
 */
export function fieldText(field: ComboboxField, state: ComboboxState, label: string): string {
	if (state.name === 'searching') return state.query;
	return field === 'value' ? label : '';
}

/** Whether typing makes the first match active, so that Enter chooses it. */
export type ComboboxHighlight = 'first' | 'none';

/** Which option is active after typing. Never one after deleting everything: that is not a search. */
export function activeAfterTyping(highlight: ComboboxHighlight, query: string): 'first' | 'none' {
	return query.trim() === '' ? 'none' : highlight;
}

/** Whether Enter chooses, does nothing, or is left to the browser, which submits a form. */
export function enterDoes(state: ComboboxState, hasActive: boolean): 'choose' | 'nothing' | 'browser' {
	if (state.name === 'closed') return 'browser';
	return hasActive ? 'choose' : 'nothing';
}

export type ComboboxFilter<Item extends ListItem> = (item: Item, query: string) => boolean;

/**
 * Whether the label contains the text. Case, accents and spaces around the text do not matter, and
 * a Korean syllable matches while it is still being typed: `하` finds 한국.
 */
export function labelContains(item: ListItem, query: string): boolean {
	return lettersOf(item.label).includes(lettersOf(query.trim()));
}

/** The options to show. A group without any left is not shown either. */
export function matchingEntries<Item extends ListItem>(
	entries: ListEntries<Item>,
	state: ComboboxState,
	matches: ComboboxFilter<Item>
): ListEntries<Item> {
	if (state.name !== 'searching' || state.query.trim() === '') return entries;
	const { query } = state;
	return entries.flatMap((entry): (Item | ListGroup<Item>)[] => {
		if (!isListGroup(entry)) return matches(entry, query) ? [entry] : [];
		const items = entry.items.filter((item) => matches(item, query));
		return items.length > 0 ? [{ ...entry, items }] : [];
	});
}
