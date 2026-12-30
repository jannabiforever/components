/** Finding an option by typing the start of its label. */
import type { ListItem } from './rules.js';

export type Typeahead = {
	readonly query: string;
	/** When the last letter was typed, in milliseconds. */
	readonly at: number;
};

/** A longer pause than this starts a new search. */
export const TYPEAHEAD_PAUSE = 1000;

export const noTypeahead: Typeahead = { query: '', at: -Infinity };

export function isTyping(typeahead: Typeahead, now: number): boolean {
	return typeahead.query !== '' && now - typeahead.at <= TYPEAHEAD_PAUSE;
}

export function typeLetter(typeahead: Typeahead, letter: string, now: number): Typeahead {
	return { query: isTyping(typeahead, now) ? typeahead.query + letter : letter, at: now };
}

/**
 * The index of the option the query means, or -1 if there is none.
 *
 * One letter, or the same one repeated, goes to the next option that starts with it. Anything
 * longer stays on the active option for as long as it still matches.
 */
export function findByTypeahead(
	items: readonly ListItem[],
	active: number,
	query: string
): number {
	const typed = lettersOf(query);
	if (!typed) return -1;
	const [firstLetter = ''] = query;
	const repeated = [...query].every((letter) => letter === firstLetter);
	const start = repeated ? active + 1 : Math.max(active, 0);
	const wanted = repeated ? lettersOf(firstLetter) : typed;

	for (let step = 0; step < items.length; step++) {
		const index = (start + step) % items.length;
		const item = items[index];
		if (item && !item.disabled && lettersOf(item.label).startsWith(wanted)) return index;
	}
	return -1;
}

/**
 * Text as the keys that type it, so that case and accents do not matter.
 *
 * Outside a text field a Korean keyboard sends single letters (ㅎ, ㅏ, ㄴ) that never join into 한.
 * Labels are taken apart the same way, so typing ㅎㅏㄴ finds 한국.
 */
export function lettersOf(text: string): string {
	return text
		.normalize('NFKD')
		.replace(/\p{Mn}/gu, '')
		.replace(/[\u1161-\u11c2]/g, (letter) => typedAs.get(letter) ?? letter)
		.toLowerCase();
}

/**
 * Korean letters that are typed with other letters: a final consonant is typed as an initial one,
 * and a compound letter as its parts. The rows follow the order of the Unicode block.
 */
const typedAs = new Map<string, string>([
	...rows(0x11a8, 'ㄱ ㄲ ㄱㅅ ㄴ ㄴㅈ ㄴㅎ ㄷ ㄹ ㄹㄱ ㄹㅁ ㄹㅂ ㄹㅅ ㄹㅌ ㄹㅍ ㄹㅎ ㅁ ㅂ ㅂㅅ ㅅ ㅆ ㅇ ㅈ ㅊ ㅋ ㅌ ㅍ ㅎ'),
	...rows(0x1161, 'ㅏ ㅐ ㅑ ㅒ ㅓ ㅔ ㅕ ㅖ ㅗ ㅗㅏ ㅗㅐ ㅗㅣ ㅛ ㅜ ㅜㅓ ㅜㅔ ㅜㅣ ㅠ ㅡ ㅡㅣ ㅣ')
]);

function rows(start: number, letters: string): [string, string][] {
	return letters
		.split(' ')
		.map((typed, index) => [String.fromCharCode(start + index), typed.normalize('NFKD')]);
}
