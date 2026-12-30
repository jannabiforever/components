// What each edit does to the code. Plain functions, so RULES.md can be written by running them.
// Nothing here touches the DOM or Svelte.

const characters = {
	digits: { set: '0-9', inputmode: 'numeric' },
	letters: { set: 'a-zA-Z', inputmode: 'text' },
	alphanumeric: { set: 'a-zA-Z0-9', inputmode: 'text' }
} as const satisfies Record<string, { set: string; inputmode: 'numeric' | 'text' }>;

/** Which characters a code can hold. The keyboard on a phone follows from it. */
export type AllowedCharacters = keyof typeof characters;

/** A union, not `number`, so 0, -1 and 2.5 do not compile. */
export type SlotCount = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
/** Slots per group: `[3, 3]` is six slots split in the middle. The length of the code is the sum. */
export type SlotGroups = readonly [SlotCount, ...SlotCount[]];

export const inputmode = (allow: AllowedCharacters) => characters[allow].inputmode;

/** For the `pattern` attribute, so the browser refuses to submit half a code. */
export const pattern = (allow: AllowedCharacters, length: number) =>
	`[${characters[allow].set}]{${length}}`;

export const codeLength = (groups: SlotGroups) =>
	groups.reduce<number>((sum, count) => sum + count, 0);

/** Drops what is not allowed. Full-width characters, as East Asian keyboards type them, count. */
export const clean = (text: string, allow: AllowedCharacters) =>
	text.normalize('NFKC').replace(new RegExp(`[^${characters[allow].set}]`, 'g'), '');

export const accepts = (text: string, allow: AllowedCharacters) =>
	clean(text, allow) === text.normalize('NFKC');

/**
 * The code and what is selected in it. Characters never have a gap between them. One selected
 * character is the active slot; a caret with nothing selected sits on the first empty slot.
 */
export interface Code {
	readonly text: string;
	readonly start: number;
	readonly end: number;
	/** The selection is being extended to the left. */
	readonly backward: boolean;
}

const at = (text: string, start: number, end: number, backward = false): Code => ({
	text,
	start,
	end,
	backward
});

/** The closest slot that can be active: a filled one, or the first empty one. */
export function activate(text: string, slot: number, length: number): Code {
	const start = Math.max(0, Math.min(slot, text.length, length - 1));
	return at(text, start, Math.min(start + 1, text.length));
}

/** Typing, pasting and dropping. `added` is already clean. */
export function write(code: Code, added: string, length: number): Code {
	const { text, start, end } = code;
	if (!added) return code;
	// A whole code replaces whatever was there, wherever the caret was.
	if (added.length >= length) return activate(added.slice(0, length), length, length);
	const next = text.slice(0, start) + added + text.slice(Math.max(end, start + added.length));
	return activate(next.slice(0, length), start + added.length, length);
}

/**
 * Turns what the browser left behind into a state this component allows. The browser puts a caret
 * between two characters, which is not a slot. A selection of several characters is kept.
 * `inputType` is the `InputEvent`'s, when an edit is what moved the caret.
 */
export function settle(code: Code, length: number, inputType = ''): Code {
	const { text, start, end } = code;
	if (start !== end) return code;
	const erasing = /^delete.*Backward$/.test(inputType) && start < text.length;
	return activate(text, erasing ? start - 1 : start, length);
}

/** Where focus goes when it did not come from a pointer. */
export function enter(text: string, length: number): Code {
	return text.length === length ? at(text, 0, length) : activate(text, text.length, length);
}

export type Arrow = 'ArrowLeft' | 'ArrowRight';

/** The arrow keys. `extend` is Shift. */
export function move(code: Code, key: Arrow, extend: boolean, length: number): Code {
	const { text, start, end, backward } = code;
	const step = key === 'ArrowLeft' ? -1 : 1;
	if (!extend) {
		if (step === 1) return activate(text, end, length);
		return activate(text, end - start > 1 ? start : start - 1, length);
	}
	if (!text) return code;
	// The empty slot cannot be selected, so from there the selection starts at the last character.
	if (start === end) return step === 1 ? code : activate(text, text.length - 1, length);
	const [anchor, head] = backward ? [end - 1, start] : [start, end - 1];
	const next = Math.max(0, Math.min(head + step, text.length - 1));
	return at(text, Math.min(anchor, next), Math.max(anchor, next) + 1, next < anchor);
}
