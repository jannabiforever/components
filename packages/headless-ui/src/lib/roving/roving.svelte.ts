import { untrack } from 'svelte';
import type { Attachment } from 'svelte/attachments';
import { on } from 'svelte/events';
import {
	moveForKey,
	moveTarget,
	tabStop,
	type RovingItemState,
	type RovingRules
} from './rules.js';

export type RovingItemOptions = {
	disabled?: boolean | null | undefined;
	/** The selected or checked item. */
	current?: boolean | undefined;
	/** Runs after a key moved focus to this item. A click or `focus()` does not run it. */
	onmove?: ((event: KeyboardEvent) => void) | undefined;
};

type Entry = RovingItemState & {
	readonly element: HTMLElement;
	readonly moved: (event: KeyboardEvent) => void;
};

export type RovingGroup = {
	/** Makes an element an item of the group. It sets `tabindex`, so do not set that yourself. */
	readonly item: (options?: () => RovingItemOptions) => Attachment<HTMLElement>;
};

/**
 * A group that Tab enters once, and that arrow keys, Home and End move through. Focus really moves
 * to the item. Items are ordered as they are in the document.
 *
 * ```svelte
 * <script lang="ts">
 *   const group = createRovingGroup(() => ({
 *     axis: 'horizontal', ends: 'wrap', disabledItems: 'skip', entry: 'last-focused'
 *   }));
 * </script>
 *
 * <div role="toolbar">
 *   <button {@attach group.item()}>Bold</button>
 *   <button {@attach group.item(() => ({ disabled }))}>Italic</button>
 * </div>
 * ```
 *
 * It sets no role and no `disabled` attribute, and selects nothing: use `onmove` for that. Left and
 * right follow the CSS `direction`. Keys held with a modifier, and keys pressed in something inside
 * an item or in a text field, are left alone.
 */
export function createRovingGroup(rules: () => RovingRules): RovingGroup {
	let entries = $state.raw<readonly Entry[]>([]);
	/** By element rather than entry, because an attachment can restart while its element has focus. */
	let focused = $state.raw<HTMLElement>();
	const stop = $derived.by(() => {
		const sorted = inOrder(entries);
		return tabStop(
			rules(),
			sorted,
			sorted.find(({ element }) => element === focused)
		);
	});

	function onkeydown(event: KeyboardEvent, entry: Entry) {
		const { element } = entry;
		if (event.target !== element || event.defaultPrevented) return;
		if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
		if (usesArrowKeys(element)) return;

		const current = rules();
		const direction = getComputedStyle(element).direction === 'rtl' ? 'rtl' : 'ltr';
		const move = moveForKey(current.axis, direction, event.key);
		if (!move) return;
		// Even when there is nowhere to go, or the page would scroll at the end of the group.
		event.preventDefault();

		// `focus()` does nothing on these, so stopping at one would block the way.
		const focusable = inOrder(entries).filter(
			(other) =>
				other === entry ||
				(!other.element.matches(':disabled') &&
					other.element.checkVisibility({ visibilityProperty: true }))
		);
		const target = moveTarget(current, focusable, entry, move);
		if (!target || target === entry) return;
		target.element.focus();
		target.moved(event);
	}

	return {
		item: (options = () => ({})) => {
			const disabled = $derived(Boolean(options().disabled));
			const current = $derived(Boolean(options().current));

			return (element) => {
				const entry: Entry = {
					element,
					get disabled() {
						return disabled;
					},
					get current() {
						return current;
					},
					moved: (event) => options().onmove?.(event)
				};
				untrack(() => (entries = [...entries, entry]));
				$effect(() => {
					element.tabIndex = stop === entry ? 0 : -1;
				});

				const listeners = new AbortController();
				const untilDetached = { signal: listeners.signal };
				on(element, 'keydown', (event) => onkeydown(event, entry), untilDetached);
				on(element, 'focus', () => (focused = element), untilDetached);
				on(
					element,
					'blur',
					() => {
						// The window losing focus also blurs, but the element is still the active one.
						if (element.ownerDocument.activeElement === element) return;
						if (rules().entry === 'current' && focused === element) focused = undefined;
					},
					untilDetached
				);

				return () => {
					listeners.abort();
					entries = entries.filter((other) => other !== entry);
				};
			};
		}
	};
}

/** Sorted when used, because a keyed `{#each}` can move elements without attaching them again. */
function inOrder(entries: readonly Entry[]) {
	return entries.toSorted((a, b) =>
		a.element.compareDocumentPosition(b.element) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1
	);
}

/** Text fields move the caret, and some inputs and `<select>` change their value. */
function usesArrowKeys(element: HTMLElement) {
	return (
		element.isContentEditable ||
		element.matches(
			'textarea, select, input:not([type=button], [type=submit], [type=reset], [type=image], [type=checkbox], [type=radio], [type=file], [type=color])'
		)
	);
}
