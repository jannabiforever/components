/**
 * The rules of an accordion: which items are open, and what may change that. `accordionRules` is
 * what runs. RULES.md in this folder is written by running it.
 */

export type AccordionValue = string | number;

/** What each kind keeps open. `singleRequired` has no way to say that nothing is open. */
export type AccordionStates<Value> = {
	/** At most one item. */
	single: Value | undefined;
	/** Always exactly one item. */
	singleRequired: Value;
	/** Any number of items. */
	multiple: readonly Value[];
};

export type AccordionKind = keyof AccordionStates<unknown>;

export type AccordionState<Value, Kind extends AccordionKind> = AccordionStates<Value>[Kind];

/** Why the open items changed. The part before the colon is who did it. */
export type AccordionCause =
	| 'user:press'
	/** The browser is about to show text in a closed item, for find in page or a link to it. */
	| 'browser:reveal';

/** What is open after the signal, from what was open and the item that the signal was for. */
type Change<Kind extends AccordionKind> = <Value>(
	open: AccordionState<Value, Kind>,
	item: Value
) => AccordionState<Value, Kind>;

/** What each signal does to an item that is closed or open. `null` means it does nothing. */
export type AccordionRules = {
	single: {
		closed: { 'user:press': Change<'single'>; 'browser:reveal': Change<'single'> };
		open: { 'user:press': Change<'single'>; 'browser:reveal': null };
	};
	singleRequired: {
		closed: { 'user:press': Change<'singleRequired'>; 'browser:reveal': Change<'singleRequired'> };
		open: { 'user:press': null; 'browser:reveal': null };
	};
	multiple: {
		closed: { 'user:press': Change<'multiple'>; 'browser:reveal': Change<'multiple'> };
		open: { 'user:press': Change<'multiple'>; 'browser:reveal': null };
	};
};

export const accordionRules: AccordionRules = {
	single: {
		closed: { 'user:press': (_, item) => item, 'browser:reveal': (_, item) => item },
		open: { 'user:press': () => undefined, 'browser:reveal': null }
	},
	singleRequired: {
		closed: { 'user:press': (_, item) => item, 'browser:reveal': (_, item) => item },
		open: { 'user:press': null, 'browser:reveal': null }
	},
	multiple: {
		closed: {
			'user:press': (open, item) => [...open, item],
			'browser:reveal': (open, item) => [...open, item]
		},
		open: {
			'user:press': (open, item) => open.filter((other) => other !== item),
			'browser:reveal': null
		}
	}
};

export function isOpen<Value extends AccordionValue>(
	open: AccordionState<Value, AccordionKind>,
	item: Value
) {
	return typeof open === 'object' ? open.includes(item) : open === item;
}

/** The change that a signal makes, or `null` if it is ignored. */
export function accordionChange<Value extends AccordionValue, Kind extends AccordionKind>(
	kind: Kind,
	open: AccordionState<Value, Kind>,
	item: Value,
	cause: AccordionCause
): { readonly open: AccordionState<Value, Kind> } | null {
	// TypeScript cannot follow that the rule and `open` are of the same kind. This is the only cast.
	const change = accordionRules[kind][isOpen(open, item) ? 'open' : 'closed'][
		cause
	] as Change<Kind> | null;
	return change && { open: change(open, item) };
}
