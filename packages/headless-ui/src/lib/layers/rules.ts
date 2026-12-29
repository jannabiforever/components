/**
 * What one press of Escape closes when layers sit on top of each other.
 *
 * How deep layers nest is only known while the app runs, so no type can list every nesting. A type
 * can ask for every pair of neighbours though, and any nesting is a chain of those pairs.
 */

/** Adding a kind here is a compile error in every `EscapeRules` until its pairs are filled in. */
export type LayerKind = 'dialog' | 'popover';

/**
 * Escape always closes the top layer. Then, for the layer right below it:
 * - `stop`: it stays open
 * - `continue`: it closes too, and the same question is asked for the layer below that
 */
export type EscapeStep = 'stop' | 'continue';

/** Read as `rules[below][above]`. Holding the key down counts as one press. */
export type EscapeRules = {
	readonly [Below in LayerKind]: { readonly [Above in LayerKind]: EscapeStep };
};

/** The rules worked out for a nesting that is written down, from bottom to top. */
export type AfterEscape<
	Rules extends EscapeRules,
	Stack extends readonly LayerKind[]
> = Stack extends readonly [
	...infer Rest extends readonly LayerKind[],
	infer Above extends LayerKind
]
	? Rest extends readonly [...LayerKind[], infer Below extends LayerKind]
		? Rules[Below][Above] extends 'continue'
			? AfterEscape<Rules, Rest>
			: Rest
		: []
	: [];

/** How many layers one Escape closes, counted from the top. `stack` is from bottom to top. */
export function countClosedByEscape(rules: EscapeRules, stack: readonly LayerKind[]): number {
	let closed = 0;
	for (let i = stack.length - 1; i >= 0; i--) {
		closed++;
		const above = stack[i];
		const below = stack[i - 1];
		if (!above || !below || rules[below][above] === 'stop') break;
	}
	return closed;
}

/**
 * What Chromium does by itself with plain `<dialog>` and `popover="auto"`. Nothing here is used:
 * it shows what we replace, and `tests/layers.spec.ts` fails if it stops being true.
 */
export const browserEscape = {
	'dialogs opened by a click each': {
		opened: ['dialog', 'dialog', 'dialog'],
		afterEscape: ['dialog', 'dialog']
	},
	'dialogs opened by one click': {
		opened: ['dialog', 'dialog', 'dialog'],
		afterEscape: ['dialog']
	},
	'dialogs, with Escape held down': {
		opened: ['dialog', 'dialog', 'dialog'],
		afterEscape: []
	},
	/** Opening the second dialog already closed the popover. */
	'a dialog opened from a popover': {
		opened: ['dialog', 'dialog'],
		afterEscape: ['dialog']
	}
} as const satisfies Record<
	string,
	{ readonly opened: readonly LayerKind[]; readonly afterEscape: readonly LayerKind[] }
>;
