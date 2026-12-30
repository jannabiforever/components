type Letter =
	| 'b' | 'd' | 'e' | 'f' | 'g' | 'h' | 'i' | 'j' | 'k'
	| 'l' | 'm' | 'o' | 'p' | 'r' | 's' | 'u' | 'y';

/**
 * `Mod` is Command on Apple devices and Control elsewhere. Left out are the letters that browsers
 * keep for themselves (N, T, W, Q) and those that edit text (A, C, V, X, Z).
 */
export type SidebarShortcut = `Mod+${Letter}`;

export function matchesShortcut(event: KeyboardEvent, shortcut: SidebarShortcut) {
	const letter = shortcut.slice('Mod+'.length);
	const apple = /Mac|iPhone|iPad/.test(navigator.platform);
	const mod = apple ? event.metaKey && !event.ctrlKey : event.ctrlKey && !event.metaKey;
	if (!mod || event.altKey || event.shiftKey) return false;
	const key = event.key.toLowerCase();
	// With a Korean or Russian layout the key is not a Latin letter, so go by its place instead.
	return /^[a-z]$/.test(key) ? key === letter : event.code === `Key${letter.toUpperCase()}`;
}
