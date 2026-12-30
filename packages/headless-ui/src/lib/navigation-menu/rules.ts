/** Every choice that decides how a navigation menu behaves. None has a default here. */
export type NavigationMenuRules = {
	/**
	 * - `hover`: a mouse or pen opens a panel by resting on its trigger, and closes it by leaving. A
	 *   click opens it too, which is what touch and the keyboard do.
	 * - `click`: only a click opens and closes it
	 *
	 * Focus alone never opens a panel, or Tab would have to go through every link of the site.
	 */
	readonly opens:
		| {
				readonly on: 'hover';
				/** Milliseconds that the pointer has to rest on a trigger, unless another panel is open. */
				readonly openDelay: number;
				/** Milliseconds after the pointer left. Also the time to cross a gap to the panel. */
				readonly closeDelay: number;
				/** Milliseconds after one closed in which the pointer still opens the next at once. */
				readonly skipDelayFor: number;
		  }
		| { readonly on: 'click' };
	/** What an arrow key does on the last trigger or link: go on at the first, or nothing. */
	readonly ends: 'wrap' | 'stop';
	/** What a click outside does to an open panel. */
	readonly outsideClick: 'close' | 'stay';
	/**
	 * What choosing a link in a panel does to the panel. An app that changes pages without loading
	 * them, such as with SvelteKit, wants `close`. A link opened in another tab closes nothing.
	 */
	readonly linkClick: 'close' | 'stay';
};

/** How the panel of a trigger came to be as it is. */
export type NavigationMenuPanel = 'closed' | 'opened-by-hover' | 'opened-by-click';

/**
 * What a click on a trigger does. Hover may open the panel just before the click lands, and that
 * click meant to open it, so it does not close it. The delays are in `open-delay/rules.ts`.
 */
export const clicks = {
	closed: 'open',
	'opened-by-hover': 'keep',
	'opened-by-click': 'close'
} as const satisfies Record<NavigationMenuPanel, 'open' | 'keep' | 'close'>;

type Move = 'next' | 'previous' | 'first' | 'last';

/**
 * What keys do. `bar` is on a trigger or a link beside the triggers, `panel` on a link in a panel.
 * Left and right are swapped where text runs from right to left. Tab, Enter and Space are the
 * browser's own, and Escape belongs to `open-delay`.
 */
export const keys = {
	bar: {
		ArrowRight: 'next',
		ArrowLeft: 'previous',
		Home: 'first',
		End: 'last',
		/** Opens the panel if needed, and goes to its first link. */
		ArrowDown: 'enter'
	},
	panel: { ArrowDown: 'next', ArrowUp: 'previous', Home: 'first', End: 'last' }
} as const satisfies Record<'bar' | 'panel', Record<string, Move | 'enter'>>;

/** What a key does, or `undefined` if it is left to the browser. */
export function moveFor(place: 'bar' | 'panel', key: string, rtl: boolean) {
	const table: Partial<Record<string, Move | 'enter'>> = keys[place];
	const mirrored = { ArrowLeft: 'ArrowRight', ArrowRight: 'ArrowLeft' }[key];
	return table[(rtl && mirrored) || key];
}

/** The place to go to in a list, or `undefined` to stay. */
export function indexAfter(
	move: Move,
	index: number,
	length: number,
	ends: NavigationMenuRules['ends']
) {
	if (move === 'first') return 0;
	if (move === 'last') return length - 1;
	const to = index + (move === 'next' ? 1 : -1);
	if (ends === 'wrap') return (to + length) % length;
	return to >= 0 && to < length ? to : undefined;
}
